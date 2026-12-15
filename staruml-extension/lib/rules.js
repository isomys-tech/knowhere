/*
 * Knowhere MVP validation rules (pure).
 *
 * Each rule: { id, severity, message, appliesTo, check(elem) -> boolean }
 * `check` returns true when the element is valid OR when the rule does not
 * apply to it. Rule ids reuse the validation identifiers of /specs where they
 * exist; KH-* ids are implementation checks of approved relation rules.
 *
 * Validation is deliberately progressive: legitimate UML usage that Knowhere
 * does not catalogue is never reported.
 */

const defs = require('./definitions')
const mu = require('./model-utils')
const caps = require('./capabilities')
const ag = require('./activity-graph')
const inputs = require('./prompt-inputs')

// Minimal UML type hierarchy needed for offline (.mdj) evaluation.
const SUBTYPES = {
  UMLDependency: ['UMLDependency', 'UMLAbstraction', 'UMLRealization', 'UMLInterfaceRealization',
    'UMLComponentRealization', 'UMLDeployment'],
  UMLConstraint: ['UMLConstraint', 'UMLIntervalConstraint', 'UMLTimeConstraint', 'UMLDurationConstraint'],
  UMLAction: ag.ACTION_TYPES,
  UMLFinalNode: ['UMLActivityFinalNode', 'UMLFlowFinalNode'],
  UMLActivityNode: ['UMLAction', 'UMLStructuredActivityNode', 'UMLExpansionRegion', 'UMLInitialNode', 'UMLActivityFinalNode',
    'UMLFlowFinalNode', 'UMLForkNode', 'UMLJoinNode', 'UMLMergeNode', 'UMLDecisionNode', 'UMLObjectNode',
    'UMLCentralBufferNode', 'UMLDataStoreNode', 'UMLActivityParameterNode'],
  UMLActivityEdge: ['UMLControlFlow', 'UMLObjectFlow', 'UMLActivityInterrupt'],
  UMLActivityGroup: ['UMLActivityPartition', 'UMLInterruptibleActivityRegion']
}

// Does `elem` belong to one of `types`? Uses StarUML's `type` registry when
// available, otherwise the table above (offline mode).
function isA (elem, typeNameWanted) {
  const g = typeof global !== 'undefined' ? global : {}
  if (g.type && g.type[typeNameWanted] && typeof elem.getClassName === 'function') {
    return elem instanceof g.type[typeNameWanted]
  }
  const t = mu.typeName(elem)
  if (!t) return false
  // Every element of the file: model elements, relationships, views, tags.
  if (typeNameWanted === 'Element') return true
  // Offline mode mirrors StarUML's hierarchy: relationships (source/target or
  // end1/end2) extend Relationship, NOT UMLModelElement.
  const isUml = /^UML/.test(t) && !/(View|Diagram)$/.test(t)
  const directed = isUml && 'source' in elem && 'target' in elem
  const undirected = isUml && 'end1' in elem && 'end2' in elem
  if (typeNameWanted === 'UMLModelElement') return isUml && !directed && !undirected
  if (typeNameWanted === 'UMLDirectedRelationship') return directed
  if (typeNameWanted === 'UMLUndirectedRelationship') return undirected
  return (SUBTYPES[typeNameWanted] || [typeNameWanted]).includes(t)
}

// Every UML model element, including relationships.
const ANY_UML = ['UMLModelElement', 'UMLDirectedRelationship', 'UMLUndirectedRelationship']

function knowhereTargetConcept (rel) {
  return rel && rel.target ? mu.conceptOf(rel.target) : null
}

const RULES = []

// --- Element rules derived from the registry ------------------------------
for (const c of defs.CONCEPTS) {
  const st = `«${c.stereotype}»`
  const applies = elem => { const k = mu.conceptOf(elem); return k && k.id === c.id }

  RULES.push({
    id: c.rules.metaclass, severity: 'ERROR', appliesTo: ANY_UML,
    message: `${st} must be applied to UML ${c.metaclass.replace(/^UML/, '')} (${c.spec}).`,
    check: elem => !applies(elem) || mu.typeName(elem) === c.metaclass
  })

  if (c.rules.name) {
    RULES.push({
      id: c.rules.name, severity: 'ERROR', appliesTo: ['UMLModelElement'],
      message: `${st} element must have a non-empty name.`,
      check: elem => !applies(elem) || !mu.isBlank(elem.name)
    })
  }

  for (const p of c.properties) {
    if (p.required) {
      RULES.push({
        id: p.rule, severity: 'ERROR', appliesTo: ['UMLModelElement'],
        message: `${st} '${p.name}' must be defined and non-empty.`,
        check: elem => !applies(elem) || !mu.isBlank(mu.propertyValue(elem, p))
      })
    }
    if (p.type === 'enum') {
      RULES.push({
        id: p.rule, severity: 'ERROR', appliesTo: ['UMLModelElement'],
        message: `${st} '${p.name}', when defined, must be one of: ${p.values.join(', ')}.`,
        check: elem => {
          if (!applies(elem)) return true
          const v = mu.propertyValue(elem, p)
          return v === '' || p.values.includes(v)
        }
      })
    }
    if (p.type === 'set') {
      RULES.push({
        id: p.rule, severity: 'ERROR', appliesTo: ['UMLModelElement'],
        message: `${st} '${p.name}' must use only approved values, comma-separated without spaces or duplicates, in vocabulary order: ${p.values.join(',')}.`,
        check: elem => !applies(elem) || caps.parse(mu.propertyValue(elem, p), p.values).canonical
      })
    }
  }
}

// --- Constraints / Policy ---------------------------------------------------
RULES.push({
  id: 'CO-V001', severity: 'ERROR', appliesTo: ['UMLConstraint'],
  message: 'Constraint must have a non-empty specification.',
  check: elem => !isA(elem, 'UMLConstraint') || !mu.isBlank(elem.specification)
})

// CO-010 / SB-2 (approved): constrainedElements is the canonical scope; when empty,
// the owning element is the fallback scope unless the owner is not a model
// element (e.g. the Project root).
RULES.push({
  id: 'CO-V004', severity: 'ERROR', appliesTo: ['UMLConstraint'],
  message: 'Constraint scope is undefined: set constrainedElements or own it by a model element (not the Project root).',
  check: elem => {
    if (!isA(elem, 'UMLConstraint')) return true
    if ((elem.constrainedElements || []).length > 0) return true
    return !!elem._parent && isA(elem._parent, 'UMLModelElement')
  }
})

// --- Prompt inputs (specs/30-artifacts/prompt.md) ---------------------------
RULES.push({
  id: 'PR-V003', severity: 'ERROR', appliesTo: ['UMLArtifact'],
  message: 'A «Prompt» declaresInputs marker must be a single native Boolean Tag.',
  check: elem => {
    if (!inputs.isPrompt(elem)) return true
    const marker = inputs.marker(elem)
    // An ordinary UML tag with this name predates the PL4 contract.
    const historical = mu.languageVersion(elem.stereotype._parent) === defs.LEGACY_LANGUAGE_VERSION
    return marker.valid || (historical && !marker.optedIn)
  }
})

RULES.push({
  id: 'PR-V004', severity: 'ERROR', appliesTo: ['UMLArtifact'],
  message: 'Each declared «Prompt» input must be a directly owned UMLAttribute with a unique valid name, an allowed primitive type reference, and multiplicity 1 or 0..1.',
  check: elem => !inputs.isPrompt(elem) || inputs.inspectInputs(elem).problems.length === 0,
  detail: elem => inputs.inspectInputs(elem).problems.join('; ')
})

RULES.push({
  id: 'PR-V005', severity: 'ERROR', appliesTo: ['UMLArtifact'],
  message: `An explicit «Prompt» input contract requires Knowhere ${defs.LANGUAGE_VERSION}. Declare the version explicitly after reviewing the model.`,
  check: elem => !inputs.declaresInputs(elem) || mu.languageVersion(elem.stereotype._parent) === defs.LANGUAGE_VERSION
})

// --- Templates (specs/30-artifacts/template.md) ------------------------------
// TE-V001..V003 are generated from the registry; an empty documentation is
// reported by TE-V003 only.
const isTemplate = elem => { const c = mu.conceptOf(elem); return !!c && c.id === 'template' }

RULES.push({
  id: 'TE-V004', severity: 'WARN', appliesTo: ['UMLModelElement'],
  message: 'A «Template» documentation must contain the exact heading line "## Template" followed by "## Placeholders", with a non-empty Template section (TE-003).',
  check: elem => !isTemplate(elem) || mu.isBlank(elem.documentation) || mu.templateSections(elem.documentation).valid,
  detail: elem => mu.templateSections(elem.documentation).problems.join('; ')
})

// --- Relations (relations.md §3, §4, §5, §7, §17) ---------------------------
RULES.push({
  id: 'KH-R001', severity: 'ERROR', appliesTo: ANY_UML,
  message: '«uses» and «enforces» must be applied to a UML Dependency (RE-002, RE-005).',
  check: elem => !mu.relationOf(elem) || mu.typeName(elem) === 'UMLDependency'
})

RULES.push({
  id: 'KH-R002', severity: 'ERROR', appliesTo: ['UMLDependency'],
  message: '«enforces» must go from an enforcement mechanism to a «Policy» (RE-005).',
  check: elem => {
    const r = mu.relationOf(elem)
    if (!r || r.id !== 'enforces') return true
    const k = knowhereTargetConcept(elem)
    return !!k && k.id === 'policy'
  }
})

RULES.push({
  id: 'KH-R003', severity: 'ERROR', appliesTo: ['UMLDependency'],
  message: 'Interface Realization (provided Tool) must target a UML Interface (RE-004).',
  check: elem => mu.typeName(elem) !== 'UMLInterfaceRealization' || mu.typeName(elem.target) === 'UMLInterface'
})

RULES.push({
  id: 'KH-R004', severity: 'WARN', appliesTo: ['UMLDependency'],
  message: 'A «Tool» should be required through a plain Dependency (Required Interface), not «uses» (RE-003).',
  check: elem => {
    const r = mu.relationOf(elem)
    if (!r || r.id !== 'uses') return true
    const k = knowhereTargetConcept(elem)
    return !(k && k.id === 'tool')
  }
})

RULES.push({
  id: 'KH-R005', severity: 'WARN', appliesTo: ['UMLDependency'],
  message: 'Suspicious relation: a «Tool» or «Policy» should not «uses» another element (relations.md §17).',
  check: elem => {
    const r = mu.relationOf(elem)
    if (!r || r.id !== 'uses') return true
    const k = elem.source ? mu.conceptOf(elem.source) : null
    return !(k && (k.id === 'tool' || k.id === 'policy'))
  }
})

// --- Interactions (specs/45-mappings-uml/interaction.md, D-SEQ-1) -----------
const interactionOf = lifeline => lifeline && lifeline._parent && mu.typeName(lifeline._parent) === 'UMLInteraction' ? lifeline._parent : null

RULES.push({
  id: 'IN-V001', severity: 'ERROR', appliesTo: ['UMLInteraction'],
  message: 'An Interaction must be owned through a UML Collaboration, not directly by a Knowhere architectural element (IN-002).',
  check: elem => mu.typeName(elem) !== 'UMLInteraction' || !mu.conceptOf(elem._parent)
})

RULES.push({
  id: 'IN-V002', severity: 'ERROR', appliesTo: ['UMLLifeline'],
  message: 'A Lifeline role must belong to the Collaboration that owns the Interaction, not to a Knowhere architectural element (IN-002).',
  check: elem => {
    if (mu.typeName(elem) !== 'UMLLifeline') return true
    const role = elem.represent
    if (!role || typeof role !== 'object') return true
    if (mu.conceptOf(role._parent)) return false
    const interaction = interactionOf(elem)
    const collaboration = interaction && interaction._parent
    return !collaboration || mu.typeName(collaboration) !== 'UMLCollaboration' || role._parent === collaboration
  }
})

RULES.push({
  id: 'IN-V003', severity: 'WARN', appliesTo: ['UMLLifeline'],
  message: 'Lifeline without a typed role: drag the existing element from the Model Explorer so the participant has an architectural identity (IN-004).',
  check: elem => {
    if (mu.typeName(elem) !== 'UMLLifeline') return true
    const role = elem.represent
    return !!role && typeof role === 'object' && !!role.type && typeof role.type === 'object'
  }
})

// --- Workflows (specs/45-mappings-uml/workflow.md, D-ACT-1) -----------------
RULES.push({
  id: 'WF-V001', severity: 'WARN', appliesTo: ['UMLActivityPartition'],
  message: "Swimlane with nodes but no valid represented element: use Tools > Knowhere > Set Partition Element... to reference the responsible element (WF-004).",
  check: elem => {
    if (mu.typeName(elem) !== 'UMLActivityPartition') return true
    if ((elem.nodes || []).length === 0) return true
    return !!mu.representedElement(elem)
  }
})

// Workflow graph rules (workflow.md §8). Counts use the edges of the owning
// Activity whose opposite end is resolved. ERROR = UML 2.5 well-formedness
// constraint; WARN = valid UML that is almost always unintended.
// `check(elem, ctx)` and `detail(elem, ctx)` share the per-run context of
// validate(); without one (StarUML Validation panel) the default is used.
const tn = mu.typeName
const isControl = e => tn(e) === 'UMLControlFlow'
const ins = (n, ctx) => ag.incoming(n, ctx)
const outs = (n, ctx) => ag.outgoing(n, ctx)
const toList = (edges, end) => edges.map(e => ag.label(e[end])).join(', ') || 'none'
const inDetail = (n, ctx) => `${ins(n, ctx).length} incoming flow(s) from ${toList(ins(n, ctx), 'source')}`
const outDetail = (n, ctx) => `${outs(n, ctx).length} outgoing flow(s) to ${toList(outs(n, ctx), 'target')}`
const guardOf = e => String(e.guard || '').trim().replace(/^\[(.*)\]$/, '$1').trim()

RULES.push({
  id: 'WF-V002', severity: 'ERROR', appliesTo: ['UMLActivityEdge'],
  message: 'Activity flow with an unresolved source or target: reconnect it or delete it from the model (Edit > Delete from Model).',
  check: e => !ag.EDGE_TYPES.includes(tn(e)) || (ag.isResolved(e.source) && ag.isResolved(e.target)),
  detail: e => `source ${ag.isResolved(e.source) ? ag.label(e.source) : 'missing'}, target ${ag.isResolved(e.target) ? ag.label(e.target) : 'missing'}`
})

RULES.push({
  id: 'WF-V003', severity: 'ERROR', appliesTo: ['UMLMergeNode'],
  message: 'A MergeNode must have exactly one outgoing flow (UML MergeNode::one_outgoing_edge). To branch, use a DecisionNode.',
  check: (n, ctx) => tn(n) !== 'UMLMergeNode' || outs(n, ctx).length === 1,
  detail: outDetail
})

RULES.push({
  id: 'WF-V003', severity: 'WARN', appliesTo: ['UMLMergeNode'],
  message: 'A MergeNode with fewer than two incoming flows merges nothing: a flow is probably not connected.',
  check: (n, ctx) => tn(n) !== 'UMLMergeNode' || ins(n, ctx).length >= 2,
  detail: inDetail
})

// UML: one or two incoming edges, the second being the decisionInputFlow (an
// ObjectFlow). StarUML 7 has no decisionInputFlow property, so a second
// incoming edge is accepted only when it can be one: at least one ObjectFlow.
RULES.push({
  id: 'WF-V004', severity: 'WARN', appliesTo: ['UMLDecisionNode'],
  message: 'A DecisionNode should have exactly one incoming flow (plus, optionally, one ObjectFlow as decision input). Several incoming flows mean the node is also used as a merge: add a MergeNode before it.',
  check: (n, ctx) => {
    if (tn(n) !== 'UMLDecisionNode') return true
    const i = ins(n, ctx)
    return i.length === 1 || (i.length === 2 && i.some(e => tn(e) === 'UMLObjectFlow'))
  },
  detail: inDetail
})

RULES.push({
  id: 'WF-V005', severity: 'WARN', appliesTo: ['UMLDecisionNode'],
  message: 'Decision branches are not distinguishable: a DecisionNode needs at least two outgoing flows, each with a distinct non-empty guard ("else" allowed).',
  check: (n, ctx) => {
    if (tn(n) !== 'UMLDecisionNode') return true
    const guards = outs(n, ctx).map(guardOf)
    return guards.length >= 2 && guards.every(g => g !== '') && new Set(guards.map(g => g.toLowerCase())).size === guards.length
  },
  detail: (n, ctx) => outs(n, ctx).map(e => `${ag.label(e.target)} [${guardOf(e) || 'no guard'}]`).join(', ') || 'no outgoing flow'
})

RULES.push({
  id: 'WF-V006', severity: 'ERROR', appliesTo: ['UMLForkNode', 'UMLJoinNode'],
  message: 'A ForkNode must have exactly one incoming flow and a JoinNode exactly one outgoing flow (UML ForkNode::one_incoming_edge, JoinNode::one_outgoing_edge).',
  check: (n, ctx) => {
    if (tn(n) === 'UMLForkNode') return ins(n, ctx).length === 1
    if (tn(n) === 'UMLJoinNode') return outs(n, ctx).length === 1
    return true
  },
  detail: (n, ctx) => tn(n) === 'UMLForkNode' ? inDetail(n, ctx) : outDetail(n, ctx)
})

RULES.push({
  id: 'WF-V006', severity: 'WARN', appliesTo: ['UMLForkNode', 'UMLJoinNode'],
  message: 'A ForkNode with fewer than two outgoing flows forks nothing, and a JoinNode with fewer than two incoming flows joins nothing: a branch is probably not connected.',
  check: (n, ctx) => {
    if (tn(n) === 'UMLForkNode') return outs(n, ctx).length >= 2
    if (tn(n) === 'UMLJoinNode') return ins(n, ctx).length >= 2
    return true
  },
  detail: (n, ctx) => tn(n) === 'UMLForkNode' ? outDetail(n, ctx) : inDetail(n, ctx)
})

RULES.push({
  id: 'WF-V007', severity: 'ERROR', appliesTo: ['UMLInitialNode', 'UMLFinalNode'],
  message: 'An InitialNode has no incoming flow and only ControlFlows outgoing; a final node has no outgoing flow (UML InitialNode::no_incoming_edges, control_edges; FinalNode::no_outgoing_edges).',
  check: (n, ctx) => {
    if (tn(n) === 'UMLInitialNode') return ins(n, ctx).length === 0 && outs(n, ctx).every(isControl)
    if (tn(n) === 'UMLActivityFinalNode' || tn(n) === 'UMLFlowFinalNode') return outs(n, ctx).length === 0
    return true
  },
  detail: (n, ctx) => tn(n) === 'UMLInitialNode' ? `${inDetail(n, ctx)}; ${outDetail(n, ctx)}` : outDetail(n, ctx)
})

// An Action offers a token on ALL outgoing control flows (UML implicit fork).
// Several incoming control flows are an implicit convergence (Knowhere
// convention WF-008, a documented deviation from the UML implicit join): the
// Action runs each time one of them arrives. WF-V008 is therefore retired;
// suspicious convergences of parallel branches are reported by WF-V011.
// ObjectFlows (data inputs and outputs) are not counted.
const isAction = n => SUBTYPES.UMLAction.includes(tn(n))
const controlIn = (n, ctx) => ins(n, ctx).filter(isControl)
const controlOut = (n, ctx) => outs(n, ctx).filter(isControl)

RULES.push({
  id: 'WF-V009', severity: 'WARN', appliesTo: ['UMLAction'],
  message: 'Action with several outgoing control flows: in UML ALL of them start in parallel (implicit fork); guards do not make it a decision. Use a DecisionNode to choose, or a ForkNode to make parallelism explicit.',
  check: (n, ctx) => !isAction(n) || controlOut(n, ctx).length < 2,
  detail: (n, ctx) => controlOut(n, ctx).map(e => ag.label(e.target) + (guardOf(e) ? ` [${guardOf(e)}]` : '')).join(', ')
})

RULES.push({
  id: 'WF-V010', severity: 'WARN', appliesTo: ['UMLActivityNode', 'UMLActivityEdge', 'UMLActivityGroup'],
  message: 'Element of the Activity shown in no diagram (removed with Edit > Delete, which keeps it in the model): it still defines the workflow read by an implementation AI. Show it again, or remove it with Edit > Delete from Model.',
  check: (elem, ctx) => !ag.isHidden(elem, ctx),
  detail: elem => ag.EDGE_TYPES.includes(tn(elem)) ? `flow ${ag.label(elem.source)} -> ${ag.label(elem.target)}` : `${tn(elem).replace(/^UML/, '')} ${ag.label(elem)}`
})

// WF-V011 (heuristic, bounded): a JoinNode waiting for branches that are
// alternatives of one DecisionNode (only one can arrive: probable deadlock),
// or a convergence point - a MergeNode, or an Action through its incoming
// control flows (WF-008) - receiving parallel branches of one fork (a ForkNode
// or an Action with several outgoing control flows): what follows runs once
// per branch, where a JoinNode was probably meant. Upstream walks are bounded
// (each node once); for a Join they stop at forks. This detects these
// patterns only and does not prove the absence of deadlock.
const syncIssue = (n, ctx) => {
  if (tn(n) === 'UMLJoinNode') return ag.divergentOrigin(n, false, ctx)
  if (tn(n) === 'UMLMergeNode') return ag.divergentOrigin(n, true, ctx)
  if (isAction(n)) return ag.divergentOrigin(n, true, ctx, controlIn(n, ctx))
  return null
}
const branch = e => `${ag.label(e.target)}${guardOf(e) ? ` [${guardOf(e)}]` : ''}`

RULES.push({
  id: 'WF-V011', severity: 'WARN', appliesTo: ['UMLJoinNode', 'UMLMergeNode', 'UMLAction'],
  message: 'Suspicious synchronisation: a JoinNode waits for alternative branches of the same DecisionNode (only one can arrive: probable deadlock; use a MergeNode), or a MergeNode or an Action receives parallel branches of the same fork without a JoinNode (what follows runs once per branch; add a JoinNode to synchronise them). Heuristic check.',
  check: (n, ctx) => !syncIssue(n, ctx),
  detail: (n, ctx) => {
    const s = syncIssue(n, ctx)
    const kind = tn(n) === 'UMLJoinNode' ? 'alternative branches of Decision' : 'parallel branches of'
    return `${kind} ${ag.label(s.origin)}: ${branch(s.first)} and ${branch(s.second)}`
  }
})

// WF-V013: expected deliverable of an Action (workflow.md §5.1, WF-009). A Tag
// 'outputTemplate' of kind 'reference' to one «Template» (0..1). A reference
// Tag without target, or a non-reference Tag with an empty value, is absent.
const outputTemplateProblem = elem => {
  const tags = mu.outputTemplateTags(elem)
  if (tags.length === 0) return null
  if (tags.length > 1) return `${tags.length} outputTemplate Tags (at most one)`
  const tag = tags[0]
  if (tag.kind !== 'reference') return mu.isBlank(tag.value) ? null : `Tag of kind '${tag.kind}' with value "${tag.value}": a name is never resolved, use a reference`
  if (!tag.reference) return null
  const target = mu.tagReference(tag)
  if (!target) return 'unresolved reference'
  if (!isTemplate(target)) return `references ${target.name ? `"${target.name}"` : target._id} (${(mu.conceptOf(target) ? '«' + mu.conceptOf(target).stereotype + '» ' : '') + tn(target)}), not a «Template»`
  return null
}

RULES.push({
  id: 'WF-V013', severity: 'ERROR', appliesTo: ['UMLAction'],
  message: 'Invalid outputTemplate: an Action references at most one «Template» through a Tag "outputTemplate" of kind reference. Use Edit Knowhere Properties... or Set Output Template... (WF-009).',
  check: n => !isAction(n) || !outputTemplateProblem(n),
  detail: n => outputTemplateProblem(n)
})

// WF-V014: a callOperation Action must reference an existing operation (UML
// CallOperationAction::operation [1]). Deleting an operation in StarUML resets
// the reference to null, so this is the trace of an operation removed from its Tool.
const isOperation = x => !!x && typeof x === 'object' && ag.isResolved(x) && tn(x) === 'UMLOperation'

RULES.push({
  id: 'WF-V014', severity: 'ERROR', appliesTo: ['UMLAction'],
  message: 'Action of kind callOperation without a valid target operation: select the operation it calls (for a Tool call, an operation of the «Tool»), or change its kind (WF-V014).',
  check: n => !isAction(n) || n.kind !== 'callOperation' || isOperation(n.target),
  detail: n => !n.target ? 'no target' : (ag.isResolved(n.target) ? `target is a ${tn(n.target)}, not an operation` : 'unresolved target')
})

// WF-V015: call of another Activity (workflow.md §5, WF-010 / D-CALL-1). The
// subactivity reference is decisive: kind 'opaque' (set by StarUML when an
// Activity is dropped on a diagram) or 'callBehavior'. Any other kind, or a
// target operation as well, is a contradiction.
const CALL_KINDS = [undefined, null, '', 'opaque', 'callBehavior']
const isActivity = x => !!x && typeof x === 'object' && ag.isResolved(x) && tn(x) === 'UMLActivity'
const callBehaviorProblem = n => {
  if (n.kind === 'callBehavior' && !isActivity(n.subactivity)) return n.subactivity ? 'callBehavior with an unresolved subactivity' : 'callBehavior without subactivity'
  if (!n.subactivity) return null
  if (n.target) return `references both an operation (${n.target.name || 'target'}) and a subactivity`
  if (!CALL_KINDS.includes(n.kind)) return `kind '${n.kind}' with a subactivity`
  return null
}

RULES.push({
  id: 'WF-V015', severity: 'ERROR', appliesTo: ['UMLAction'],
  message: 'Inconsistent call of another Activity: an Action calls an Activity through its subactivity, with kind opaque or callBehavior and no target operation; a callBehavior Action needs a subactivity (WF-010).',
  check: n => !isAction(n) || !callBehaviorProblem(n),
  detail: n => callBehaviorProblem(n)
})

RULES.push({
  id: 'WF-V013', severity: 'WARN', appliesTo: ANY_UML,
  message: 'Tag "outputTemplate" on an element that is not an Action: it has no Knowhere meaning and is ignored (WF-009).',
  check: elem => isAction(elem) || mu.outputTemplateTags(elem).length === 0,
  detail: elem => tn(elem)
})

// --- State machines (specs/45-mappings-uml/state-machine.md) ----------------
const VERTEX_TYPES = ['UMLState', 'UMLFinalState', 'UMLPseudostate', 'UMLConnectionPointReference']
const isVertex = v => !!v && typeof v === 'object' && VERTEX_TYPES.includes(mu.typeName(v))

RULES.push({
  id: 'SM-V001', severity: 'ERROR', appliesTo: ['UMLTransition'],
  message: 'Transition with an unresolved source or target state (SM-V001).',
  check: elem => mu.typeName(elem) !== 'UMLTransition' || (isVertex(elem.source) && isVertex(elem.target))
})

RULES.push({
  id: 'SM-V002', severity: 'WARN', appliesTo: ['UMLTransition'],
  message: 'Transition has a name but no trigger, guard or effect: the name carries no semantics. Use the transition QuickEdit "trigger [guard] / effect" (SM-003).',
  check: elem => {
    if (mu.typeName(elem) !== 'UMLTransition' || mu.isBlank(elem.name)) return true
    return (elem.triggers || []).length > 0 || !mu.isBlank(elem.guard) || (elem.effects || []).length > 0
  }
})

// --- Deployment (specs/40-deploiement/deployment.md, SB-1) ------------------
const isResolved = x => !!x && typeof x === 'object' && !!mu.typeName(x) && !/(View|Diagram)$/.test(mu.typeName(x))
const isInstance = x => isResolved(x) && /Instance$/.test(mu.typeName(x))
const conceptId = x => { const c = isResolved(x) ? mu.conceptOf(x) : null; return c ? c.id : null }
const isDeployment = e => mu.typeName(e) === 'UMLDeployment'

RULES.push({
  id: 'DP-V003', severity: 'ERROR', appliesTo: ['UMLDeployment'],
  message: 'Deployment with an unresolved source or target (DP-V003).',
  check: e => !isDeployment(e) || (isResolved(e.source) && isResolved(e.target))
})

RULES.push({
  id: 'DP-V002', severity: 'ERROR', appliesTo: ['UMLDeployment'],
  message: 'An «Environment» is a deployment context, not a deployment target: deploy on a «Runtime» it contains (DP-004).',
  check: e => !isDeployment(e) || conceptId(e.target) !== 'environment'
})

RULES.push({
  id: 'DP-V001', severity: 'ERROR', appliesTo: ['UMLDeployment'],
  message: 'A Knowhere element must be deployed on a «Runtime» (DP-001).',
  check: e => {
    // Unresolved ends are reported by DP-V003, Environment targets by DP-V002.
    if (!isDeployment(e) || !conceptId(e.source) || !isResolved(e.target) || conceptId(e.target) === 'environment') return true
    return conceptId(e.target) === 'runtime'
  }
})

RULES.push({
  id: 'DP-V004', severity: 'ERROR', appliesTo: ['UMLDeployment'],
  message: 'Occurrence-level deployment: instances must have resolved classifiers, and an instance of a Knowhere element must be deployed on an instance of a «Runtime» (DP-002).',
  check: e => {
    if (!isDeployment(e) || !(isInstance(e.source) || isInstance(e.target))) return true
    if (isInstance(e.source) && !isResolved(e.source.classifier)) return false
    if (isInstance(e.target) && !isResolved(e.target.classifier)) return false
    if (isInstance(e.source) && conceptId(e.source.classifier)) {
      return isInstance(e.target) && conceptId(e.target.classifier) === 'runtime'
    }
    return true
  }
})

// --- Language version (specs/00-specification-generale §14) -----------------
RULES.push({
  id: 'VR-V001', severity: 'WARN', appliesTo: ['UMLProfile'],
  message: `The Knowhere profile requires one valid languageVersion Tag. The model has no unambiguous declared version. Use Tools > Knowhere > Declare Language Version... once the model conforms to Knowhere ${defs.LANGUAGE_VERSION} (VR-001).`,
  check: elem => !mu.isKnowhereProfile(elem) || !!mu.languageVersion(elem)
})

RULES.push({
  id: 'VR-V002', severity: 'WARN', appliesTo: ['UMLProfile'],
  message: `The model declares a Knowhere language version this tool does not support (supported: ${defs.SUPPORTED_LANGUAGE_VERSIONS.join(', ')}) (VR-001).`,
  check: elem => !mu.languageVersion(elem) || defs.SUPPORTED_LANGUAGE_VERSIONS.includes(mu.languageVersion(elem))
})

// --- Model integrity (specs/00-specification-generale §11) -------------------
// KH-V001: every reference of the file must resolve to an element of the same
// file. StarUML never writes such a reference (deleting an element resets the
// references to it) and silently drops it on load (it becomes undefined), so
// this rule is effective on the .mdj file itself (mdj-inspect, offline
// validation): typically a model edited outside StarUML (merge, AI edit).
const isDanglingRef = v => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 1 && typeof v.$ref === 'string'
const danglingRefs = elem => {
  const out = []
  for (const k of Object.keys(elem)) {
    const v = elem[k]
    for (const x of Array.isArray(v) ? v : [v]) if (isDanglingRef(x)) out.push(`${k} -> ${x.$ref}`)
  }
  return out
}

RULES.push({
  id: 'KH-V001', severity: 'ERROR', appliesTo: ['Element'],
  message: 'Reference to an element that does not exist in the file (model edited outside StarUML?). StarUML would drop it silently on load: restore the element or fix the reference before opening or consuming the model (KH-V001).',
  check: elem => danglingRefs(elem).length === 0,
  detail: elem => danglingRefs(elem).slice(0, 5).join('; ')
})

// --- Legacy prototype ---------------------------------------------------------
RULES.push({
  id: 'KH-L001', severity: 'WARN', appliesTo: ANY_UML,
  message: 'Plain-text Knowhere stereotype (legacy prototype or manual typing): use the Knowhere Toolbox so the element references the Knowhere profile.',
  check: elem => {
    const s = mu.stringStereotype(elem)
    return !s || (!defs.conceptByStereotype(s) && !defs.relationByStereotype(s))
  }
})

// Evaluate all rules over a list of elements (offline / renderer helper).
// Each run uses a fresh graph context, so edits made in StarUML between two
// runs are always seen. Results carry the UML id, the owning Activity (or
// null) and an element-specific detail when the rule provides one.
function validate (elements) {
  const ctx = ag.createContext()
  const results = []
  for (const elem of elements) {
    for (const rule of RULES) {
      if (!rule.appliesTo.some(t => isA(elem, t))) continue
      if (!rule.check(elem, ctx)) {
        results.push({
          ruleId: rule.id,
          severity: rule.severity,
          message: rule.message,
          elem,
          id: elem._id,
          activity: ag.activityOf(elem),
          detail: rule.detail ? rule.detail(elem, ctx) : null
        })
      }
    }
  }
  return results
}

module.exports = { RULES, validate, isA }
