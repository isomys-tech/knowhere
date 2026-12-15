#!/usr/bin/env node
/*
 * mdj-inspect — prove that a StarUML .mdj carries the Knowhere semantics.
 *
 *   node tools/mdj-inspect.js [--qualify] <file.mdj>
 *
 * Prints a deterministic JSON summary (sorted) of what an implementation AI
 * can recover from the file: Knowhere profile identity, elements (stereotype,
 * UML metaclass, name, semantic properties), relations, Policy specification
 * and scope, and validation findings. This is a verification utility, not an
 * export format: the .mdj remains the exchanged artifact.
 *
 * Interpretation (see ai-manual/en/mdj-encoding.md):
 * - Knowhere element  = stereotype is a reference to a UMLStereotype owned by
 *                       the UMLProfile named "Knowhere";
 * - property          = Tag with the property name; missing or "" = absent;
 * - capabilities      = canonical comma-separated list;
 * - requires Tool     = UMLDependency without stereotype -> «Tool» Interface;
 * - provides Tool     = UMLInterfaceRealization -> «Tool» Interface;
 * - uses / enforces   = UMLDependency with the Knowhere «uses» / «enforces» stereotype;
 * - Policy scope      = constrainedElements, else the owning element (SB-2).
 * - interaction       = UMLInteraction; participant = Lifeline.represent.type;
 *                       message order = UMLInteraction.messages order (IN-001).
 * - workflow          = UMLActivity nodes/edges/guards; responsible element =
 *                       owning partition's 'represents' reference Tag (WF-004).
 * - state machine     = UMLStateMachine; subject = owning Knowhere element
 *                       (SM-002); transitions with triggers/guard/effects.
 * - deployment        = UMLDeployment, level 'type' (element -> «Runtime»,
 *                       SB-1 deviation) or 'instance' (instances with
 *                       classifiers); never a structural relation (DP-005).
 */
const path = require('path')
const { loadFile, loadJson } = require('./mdj-loader')
const defs = require('../lib/definitions')
const mu = require('../lib/model-utils')
const inputs = require('../lib/prompt-inputs')
const caps = require('../lib/capabilities')
const { validate } = require('../lib/rules')
const { ACTION_TYPES, createContext, graphOf } = require('../lib/activity-graph')

function ref (e) {
  if (!e) return null
  const c = mu.conceptOf(e)
  return { name: e.name || null, id: e._id, concept: c ? c.id : null, umlType: e._type }
}

function relationKind (e) {
  const r = mu.relationOf(e)
  if (r) return r.id
  const targetConcept = e.target ? mu.conceptOf(e.target) : null
  const toTool = targetConcept && targetConcept.id === 'tool'
  if (e._type === 'UMLDependency' && toTool && (!e.stereotype || e.stereotype === 'use')) return 'requires-tool'
  if (e._type === 'UMLInterfaceRealization' && toTool) return 'provides-tool'
  if (e._type === 'UMLComponentRealization') return 'component-realization'
  return null
}

// Interaction (specs/45-mappings-uml/interaction.md): participants are
// Lifelines whose role is typed by an existing element; messages are taken in
// the order of UMLInteraction.messages (never from diagram geometry).
function participantOf (lifeline) {
  if (!lifeline || lifeline._type !== 'UMLLifeline') return { lifeline: lifeline ? (lifeline.name || lifeline._id) : null, element: null }
  const role = lifeline.represent && typeof lifeline.represent === 'object' ? lifeline.represent : null
  const type = role && role.type && typeof role.type === 'object' ? role.type : null
  return { lifeline: lifeline.name || lifeline._id, role: role ? role.name || null : null, element: ref(type) }
}

function inspectInteraction (it) {
  const messages = (it.messages || []).map((m, i) => ({
    index: i,
    name: m.name || null,
    sort: m.messageSort || 'synchCall',
    signature: m.signature && typeof m.signature === 'object' ? { name: m.signature.name || null, owner: ref(m.signature._parent) } : null,
    from: participantOf(m.source).element || { unresolved: participantOf(m.source).lifeline },
    to: participantOf(m.target).element || { unresolved: participantOf(m.target).lifeline }
  }))
  const fragments = (it.fragments || []).filter(f => f._type === 'UMLCombinedFragment').length
  return {
    name: it.name || null,
    id: it._id,
    owner: ref(it._parent),
    participants: (it.participants || []).map(participantOf),
    messages,
    ...(fragments > 0 ? { combinedFragments: fragments, note: 'combined fragments are not covered (IN-005): message membership is not recoverable' } : {})
  }
}

// Workflow (specs/45-mappings-uml/workflow.md): an Activity is read from its
// nodes, partitions (model membership + 'represents' reference) and edges.
// Nothing is derived from diagram geometry.
function nodeRef (n) {
  return n ? { name: n.name || null, id: n._id, umlType: n._type } : null
}

function documentationOf (element) {
  const value = element.documentation
  return typeof value === 'string' && value.trim() ? { documentation: value } : {}
}

function workflowAncestor (element, matches) {
  const seen = new Set()
  for (let owner = element._parent; owner && owner._type !== 'UMLActivity' && !seen.has(owner); owner = owner._parent) {
    if (matches(owner)) return owner
    seen.add(owner)
  }
  return null
}

function containerOf (element) {
  const owner = workflowAncestor(element, e => e._type === 'UMLStructuredActivityNode' || e._type === 'UMLExpansionRegion')
  return owner ? { container: nodeRef(owner) } : {}
}

function inspectWorkflow (activity) {
  const graph = graphOf(activity, createContext())
  const partitions = graph.groups.filter(g => g._type === 'UMLActivityPartition').map(g => ({
    name: g.name || null, id: g._id, represents: ref(mu.representedElement(g)), nodes: (g.nodes || []).length
  }))
  const nodes = graph.nodes.map(n => {
    const item = { ...nodeRef(n), ...containerOf(n) }
    if (ACTION_TYPES.includes(n._type)) Object.assign(item, documentationOf(n))
    if (n._type === 'UMLAction' || n._type === 'UMLStructuredActivityNode') {
      item.kind = n.kind || 'opaque'
      if (n.target && typeof n.target === 'object') item.target = { name: n.target.name || null, umlType: n.target._type, owner: ref(n.target._parent) }
      // Call of another Activity (WF-010, D-CALL-1): subactivity with kind opaque or callBehavior.
      const called = mu.calledActivity(n)
      if (called) item.calls = nodeRef(called)
      if ((n.triggers || []).length > 0) item.triggers = n.triggers.map(t => ({ kind: t.kind || null, name: t.name || null, value: t.value || null }))
      // Expected deliverable (workflow.md §5.1, WF-009): present only when a
      // valid «Template» is referenced (absent = free format; invalid -> WF-V013).
      const template = mu.outputTemplateOf(n)
      if (template) item.outputTemplate = ref(template)
    }
    if (n.type && typeof n.type === 'object') item.type = ref(n.type)
    const partition = workflowAncestor(n, e => e._type === 'UMLActivityPartition')
    item.partition = partition ? partition.name || partition._id : null
    item.responsible = partition ? ref(mu.representedElement(partition)) : null
    return item
  })
  const edges = graph.edges.map(e => ({
    umlType: e._type,
    source: nodeRef(e.source),
    target: nodeRef(e.target),
    guard: e.guard || null,
    ...containerOf(e)
  }))
  return { name: activity.name || null, id: activity._id, owner: ref(activity._parent), ...documentationOf(activity), partitions, nodes, edges }
}

// State machine (specs/45-mappings-uml/state-machine.md): regions own vertices
// and transitions; triggers/guard/effects are model elements, never labels.
const behaviourNames = list => (list || []).map(b => ({ name: b.name || null, umlType: b._type }))

function inspectRegion (region) {
  const states = (region.vertices || []).map(v => {
    const s = { name: v.name || null, id: v._id, umlType: v._type }
    if (v._type === 'UMLPseudostate') s.kind = v.kind || null
    for (const [key, field] of [['entry', 'entryActivities'], ['do', 'doActivities'], ['exit', 'exitActivities']]) {
      if ((v[field] || []).length > 0) s[key] = behaviourNames(v[field])
    }
    if ((v.regions || []).length > 0) s.regions = v.regions.map(inspectRegion)
    if (v.submachine && typeof v.submachine === 'object') s.submachine = { name: v.submachine.name || null, id: v.submachine._id }
    return s
  })
  const transitions = (region.transitions || []).map(t => ({
    source: t.source ? { name: t.source.name || null, id: t.source._id, umlType: t.source._type } : null,
    target: t.target ? { name: t.target.name || null, id: t.target._id, umlType: t.target._type } : null,
    triggers: (t.triggers || []).map(e => ({
      name: e.name || null,
      kind: e.kind || 'anyReceive',
      ...(e.targetOperation && typeof e.targetOperation === 'object' ? { operation: { name: e.targetOperation.name || null, owner: ref(e.targetOperation._parent) } } : {}),
      ...(e.value ? { value: e.value } : {}),
      ...(e.expression ? { expression: e.expression } : {})
    })),
    guard: t.guard || null,
    effects: behaviourNames(t.effects),
    kind: t.kind || 'external'
  }))
  return { name: region.name || null, id: region._id, states, transitions }
}

function inspectStateMachine (sm) {
  const owner = sm._parent
  return {
    name: sm.name || null,
    id: sm._id,
    owner: ref(owner),
    subject: owner && mu.conceptOf(owner) ? ref(owner) : null,
    regions: (sm.regions || []).map(inspectRegion)
  }
}

// Deployment (specs/40-deploiement/deployment.md, SB-1). Not a structural
// relation: listed separately, keeping the level ('type' | 'instance' | 'uml').
function environmentOf (e) {
  for (let p = e && e._parent; p && typeof p === 'object'; p = p._parent) {
    const c = mu.conceptOf(p)
    if (c && c.id === 'environment') return p
  }
  return null
}

function inspectDeployment (d) {
  const isInst = x => x && typeof x === 'object' && /Instance$/.test(x._type || '')
  const classifier = x => x && x.classifier && typeof x.classifier === 'object' ? x.classifier : null
  const runtimeConcept = x => x && mu.conceptOf(x) && mu.conceptOf(x).id === 'runtime'
  let level = 'uml'
  let element = d.source
  let runtime = d.target
  // Knowhere mapping only when the deployed element is a Knowhere element and
  // the target is a «Runtime» (DP-001/DP-002); otherwise plain UML (§5).
  if (isInst(d.source) && isInst(d.target)) {
    element = classifier(d.source)
    runtime = classifier(d.target)
    if (element && mu.conceptOf(element) && runtimeConcept(runtime)) level = 'instance'
  } else if (mu.conceptOf(d.source) && runtimeConcept(d.target)) {
    level = 'type'
  }
  const env = runtime ? environmentOf(runtime) : null
  return {
    level,
    element: ref(element),
    runtime: ref(runtime),
    environment: ref(env),
    ...(level === 'instance' || isInst(d.source) ? { instance: { name: d.source.name || null, id: d.source._id }, nodeInstance: d.target ? { name: d.target.name || null, id: d.target._id } : null } : {}),
    id: d._id
  }
}

// Behavioural Tool calls, for review (informative, never a finding): a call
// does not prove a stable structural dependency (WF-005, IN-001).
// - workflow: Action of kind callOperation on an operation of a «Tool»; the
//   caller is the element represented by its partition (null = unspecified);
// - interaction: message (not a reply) to a Lifeline typed by a «Tool», or
//   whose signature is an operation of a «Tool»; the caller is the sender type.
// requiresTool: whether a Requires Tool dependency caller -> Tool exists
// (null when the caller is unspecified).
function toolCallsOf (model) {
  const isTool = e => { const c = e && typeof e === 'object' ? mu.conceptOf(e) : null; return !!c && c.id === 'tool' }
  const resolved = x => x && typeof x === 'object' && !x.$ref ? x : null
  const lifelineType = l => { const r = resolved(l && l.represent); return r ? resolved(r.type) : null }
  const responsibleOf = n => {
    for (let p = n._parent; p && typeof p === 'object'; p = p._parent) {
      if (p._type === 'UMLActivityPartition' && mu.representedElement(p)) return mu.representedElement(p)
      if (p._type === 'UMLActivity') return null
    }
    return null
  }
  const owningActivity = n => { let p = n._parent; while (p && typeof p === 'object' && p._type !== 'UMLActivity') p = p._parent; return p && p._type === 'UMLActivity' ? p : null }
  const requires = new Set(model.elements.filter(e => e._type === 'UMLDependency' && resolved(e.source) && resolved(e.target) && relationKind(e) === 'requires-tool').map(e => `${e.source._id}>${e.target._id}`))
  const calls = []
  const add = (view, where, node, caller, tool, operation) => calls.push({
    view,
    in: where ? where.name || where._id : null,
    element: nodeRef(node),
    caller: ref(caller),
    tool: ref(tool),
    operation: operation ? operation.name || null : null,
    requiresTool: caller ? requires.has(`${caller._id}>${tool._id}`) : null
  })
  for (const a of model.elements.filter(e => (e._type === 'UMLAction' || e._type === 'UMLStructuredActivityNode') && e.kind === 'callOperation')) {
    const op = resolved(a.target)
    if (op && op._type === 'UMLOperation' && isTool(op._parent)) add('workflow', owningActivity(a), a, responsibleOf(a), op._parent, op)
  }
  for (const m of model.elements.filter(e => e._type === 'UMLMessage' && e.messageSort !== 'reply')) {
    const sig = resolved(m.signature)
    const receiver = lifelineType(resolved(m.target))
    const tool = sig && isTool(sig._parent) ? sig._parent : (isTool(receiver) ? receiver : null)
    if (tool) add('interaction', resolved(m._parent), m, lifelineType(resolved(m.source)), tool, sig)
  }
  const key = c => `${c.view}|${c.in}|${c.tool.name}|${c.element.name}|${c.element.id}`
  return calls.sort((a, b) => key(a).localeCompare(key(b)))
}

function inspect (model) {
  const profile = model.elements.find(e => mu.isKnowhereProfile(e)) || null
  const elements = []
  const relations = []
  for (const e of model.elements) {
    const c = mu.conceptOf(e)
    if (c) {
      const properties = {}
      for (const p of c.properties) {
        const v = mu.propertyValue(e, p)
        if (v === '') continue
        properties[p.name] = p.type === 'set' ? caps.parse(v, p.values).values : v
      }
      const item = { concept: c.id, stereotype: c.stereotype, umlType: e._type, name: e.name || null, id: e._id, owner: ref(e._parent), properties }
      if (inputs.declaresInputs(e)) item.inputParameters = inputs.inspectInputs(e).parameters
      if (c.id === 'policy') {
        const explicit = (e.constrainedElements || []).map(ref)
        item.scope = explicit.length > 0 ? { source: 'constrainedElements', elements: explicit } : { source: 'owner (SB-2 fallback)', elements: [ref(e._parent)] }
      }
      elements.push(item)
    }
    if (e.source && e.target && /^UML/.test(e._type)) {
      const kind = relationKind(e)
      if (kind && (mu.conceptOf(e.source) || mu.conceptOf(e.target))) {
        relations.push({ kind, umlType: e._type, stereotype: mu.knowhereStereotypeName(e) || (typeof e.stereotype === 'string' ? e.stereotype : null), source: ref(e.source), target: ref(e.target), id: e._id })
      }
    }
  }
  const interactions = model.elements.filter(e => e._type === 'UMLInteraction').map(inspectInteraction)
  interactions.sort((a, b) => String(a.name).localeCompare(String(b.name)) || a.id.localeCompare(b.id))
  const workflows = model.elements.filter(e => e._type === 'UMLActivity').map(inspectWorkflow)
  workflows.sort((a, b) => String(a.name).localeCompare(String(b.name)) || a.id.localeCompare(b.id))
  const stateMachines = model.elements.filter(e => e._type === 'UMLStateMachine').map(inspectStateMachine)
  stateMachines.sort((a, b) => String(a.name).localeCompare(String(b.name)) || a.id.localeCompare(b.id))
  const deployments = model.elements.filter(e => e._type === 'UMLDeployment').map(inspectDeployment)
  const dkey = d => `${d.level}|${d.element ? d.element.name : ''}|${d.runtime ? d.runtime.name : ''}|${d.id}`
  deployments.sort((a, b) => dkey(a).localeCompare(dkey(b)))
  for (const el of elements) {
    if (el.concept === 'runtime') el.environment = ref(environmentOf(model.byId.get(el.id)))
  }
  const byName = (a, b) => (a.concept || a.kind || '').localeCompare(b.concept || b.kind || '') || String(a.name || (a.source && a.source.name)).localeCompare(String(b.name || (b.source && b.source.name))) || String(a.target ? a.target.name : '').localeCompare(String(b.target ? b.target.name : ''))
  elements.sort(byName)
  relations.sort(byName)
  const findings = validate(model.elements).map(r => ({
    rule: r.ruleId,
    severity: r.severity,
    element: r.elem.name || r.elem._id,
    id: r.id,
    ...(r.activity ? { activity: r.activity.name } : {}),
    message: r.message,
    ...(r.detail ? { detail: r.detail } : {})
  }))
  findings.sort((a, b) => a.rule.localeCompare(b.rule) || a.severity.localeCompare(b.severity) || String(a.element).localeCompare(String(b.element)) || String(a.id).localeCompare(String(b.id)))
  return {
    language: { name: defs.PROFILE_NAME, version: profile ? mu.languageVersion(profile) : null },
    profile: profile ? { name: profile.name, id: profile._id, stereotypes: (profile.ownedElements || []).filter(s => s._type === 'UMLStereotype').length } : null,
    counts: { elements: elements.length, relations: relations.length, interactions: interactions.length, workflows: workflows.length, stateMachines: stateMachines.length, deployments: deployments.length, errors: findings.filter(f => f.severity === 'ERROR').length, warnings: findings.filter(f => f.severity === 'WARN').length },
    elements,
    relations,
    interactions,
    workflows,
    stateMachines,
    deployments,
    toolCalls: toolCallsOf(model),
    validation: findings
  }
}

if (require.main === module) {
  const args = process.argv.slice(2)
  const qualify = args[0] === '--qualify'
  const [file] = qualify ? args.slice(1) : args
  if (!file || file.startsWith('--') || args.length !== (qualify ? 2 : 1)) {
    console.error('usage: node tools/mdj-inspect.js [--qualify] <file.mdj>')
    process.exit(2)
  }

  const model = loadFile(path.resolve(file))
  const out = inspect(model)
  if (qualify) {
    const reasons = []
    const profileCount = model.elements.filter(mu.isKnowhereProfile).length
    if (profileCount !== 1) reasons.push('Expected exactly one Knowhere profile.')
    if (!defs.SUPPORTED_LANGUAGE_VERSIONS.includes(out.language.version)) {
      reasons.push('The declared Knowhere language version is missing or unsupported.')
    }
    if (out.counts.errors > 0) reasons.push('The model has validation errors.')
    out.qualification = { accepted: reasons.length === 0, reasons }
  }

  console.log(JSON.stringify(out, null, 2))
  // Let stdout drain when an implementation tool consumes a large export via a pipe.
  process.exitCode = out.counts.errors > 0 || out.qualification?.accepted === false ? 1 : 0
}

module.exports = { inspect, relationKind, loadJson }
