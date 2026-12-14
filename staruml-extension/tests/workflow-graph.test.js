// Workflow graph rules WF-V002..WF-V010 — specs/45-mappings-uml/workflow.md §8 (WF-006)
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const { RULES, validate } = require('../lib/rules')
const { loadJson } = require('../tools/mdj-loader')
const { inspect } = require('../tools/mdj-inspect')
const { makeModel } = require('./fixture')

const REPO = path.join(__dirname, '..', '..')

// StarUML-shaped Activity built from a node list [id, type, name] and a flow
// list [source, target, guard?, type?]. opts.views: true (every node and flow
// has a view in an Activity Diagram owned by the Activity), or a list of ids.
function activity (nodes, flows, opts = {}) {
  const m = makeModel()
  const act = { _type: 'UMLActivity', _id: 'ACT', _parent: { $ref: m.model._id }, name: 'Flow', nodes: [], edges: [], groups: [], ownedElements: [] }
  m.model.ownedElements.push(act)
  for (const [id, type, name] of nodes) act.nodes.push({ _type: type, _id: id, _parent: { $ref: 'ACT' }, name })
  flows.forEach(([s, t, guard, type], i) => act.edges.push({
    _type: type || 'UMLControlFlow', _id: 'F' + i, _parent: { $ref: 'ACT' }, source: { $ref: s }, target: { $ref: t }, ...(guard ? { guard } : {})
  }))
  if (opts.views) {
    const shown = opts.views === true ? [...act.nodes, ...act.edges].map(x => x._id) : opts.views
    const dg = { _type: 'UMLActivityDiagram', _id: 'DG', _parent: { $ref: 'ACT' }, name: 'Diagram', ownedViews: [] }
    shown.forEach((id, i) => dg.ownedViews.push({ _type: 'UMLActionView', _id: 'V' + i, _parent: { $ref: 'DG' }, model: { $ref: id } }))
    act.ownedElements.push(dg)
  }
  return JSON.stringify(m.json())
}

const run = json => validate(loadJson(json).elements).filter(r => /^WF-V0(0[2-9]|10)$/.test(r.ruleId))
const wf = json => run(json).map(r => `${r.ruleId}:${r.severity}:${r.elem.name || r.elem._id}`).sort()

// A well-formed workflow using every construct: decision + merge loop,
// fork / join, flow final, guards including "else".
const VALID_NODES = [
  ['I', 'UMLInitialNode', 'Start'], ['A1', 'UMLAction', 'Validate'], ['M1', 'UMLMergeNode', 'Merge'],
  ['A2', 'UMLAction', 'Analyse'], ['D1', 'UMLDecisionNode', 'Enough?'], ['A3', 'UMLAction', 'Ask'],
  ['FK', 'UMLForkNode', 'Fork'], ['A4', 'UMLAction', 'Lookup'], ['A5', 'UMLAction', 'Draft'],
  ['JN', 'UMLJoinNode', 'Join'], ['A6', 'UMLAction', 'Answer'], ['FF', 'UMLFlowFinalNode', 'Log end'],
  ['E', 'UMLActivityFinalNode', 'End']
]
const VALID_FLOWS = [
  ['I', 'A1'], ['A1', 'M1'], ['A3', 'M1'], ['M1', 'A2'], ['A2', 'D1'], ['D1', 'A3', '[no]'], ['D1', 'FK', 'else'],
  ['FK', 'A4'], ['FK', 'A5'], ['A4', 'JN'], ['A5', 'JN'], ['JN', 'A6'], ['A6', 'E']
]

test('a well-formed workflow (loop, decision, fork/join, guards, else) raises no graph finding', () => {
  assert.deepEqual(wf(activity(VALID_NODES, VALID_FLOWS, { views: true })), [])
  assert.deepEqual(wf(activity(VALID_NODES, VALID_FLOWS)), [], 'also without diagram')
})

test('WF-V002: a flow with an unresolved end is an ERROR and is not counted elsewhere', () => {
  const json = activity([['A', 'UMLAction', 'A'], ['B', 'UMLAction', 'B']], [['A', 'B'], ['A', 'GONE']])
  assert.deepEqual(wf(json), ['WF-V002:ERROR:F1'])
  const r = run(json)[0]
  assert.match(r.detail, /target missing/)
})

test('WF-V003: MergeNode cardinalities (exactly one outgoing; at least two incoming)', () => {
  const n = [['A', 'UMLAction', 'A'], ['B', 'UMLAction', 'B'], ['C', 'UMLAction', 'C'], ['M', 'UMLMergeNode', 'M']]
  assert.deepEqual(wf(activity(n, [['A', 'M'], ['B', 'M'], ['M', 'C']])), [])
  assert.deepEqual(wf(activity(n, [['A', 'M'], ['B', 'M'], ['M', 'C'], ['M', 'A', 'yes']])), ['WF-V003:ERROR:M'], 'merge used as a decision')
  assert.deepEqual(wf(activity(n, [['A', 'M'], ['B', 'M']])), ['WF-V003:ERROR:M'], 'no outgoing flow')
  assert.deepEqual(wf(activity(n, [['A', 'M'], ['M', 'C']])), ['WF-V003:WARN:M'], 'single incoming flow')
  assert.deepEqual(wf(activity(n, [['M', 'C']])), ['WF-V003:WARN:M'], 'no incoming flow')
})

test('WF-V004: DecisionNode incoming flows, with the UML decisionInputFlow (ObjectFlow) allowance', () => {
  const n = [['A', 'UMLAction', 'A'], ['B', 'UMLAction', 'B'], ['O', 'UMLObjectNode', 'Score'], ['D', 'UMLDecisionNode', 'D'], ['Y', 'UMLAction', 'Y'], ['N', 'UMLAction', 'N']]
  const out = [['D', 'Y', 'yes'], ['D', 'N', 'no']]
  assert.deepEqual(wf(activity(n, [['A', 'D'], ...out])), [])
  assert.deepEqual(wf(activity(n, [['A', 'D'], ['O', 'D', null, 'UMLObjectFlow'], ...out])), [], 'second incoming ObjectFlow = decision input')
  assert.deepEqual(wf(activity(n, [['A', 'D'], ['B', 'D'], ...out])), ['WF-V004:WARN:D'], 'decision also used as a merge')
  assert.deepEqual(wf(activity(n, [['A', 'D'], ['B', 'D'], ['O', 'D', null, 'UMLObjectFlow'], ...out])), ['WF-V004:WARN:D'], 'three incoming flows')
  assert.deepEqual(wf(activity(n, out)), ['WF-V004:WARN:D'], 'no incoming flow')
})

test('WF-V005: Decision branches must be distinguishable', () => {
  const n = [['A', 'UMLAction', 'A'], ['D', 'UMLDecisionNode', 'D'], ['Y', 'UMLAction', 'Y'], ['N', 'UMLAction', 'N']]
  assert.deepEqual(wf(activity(n, [['A', 'D'], ['D', 'Y', '[approved]'], ['D', 'N', 'else']])), [])
  assert.deepEqual(wf(activity(n, [['A', 'D'], ['D', 'Y', 'yes']])), ['WF-V005:WARN:D'], 'single branch')
  assert.deepEqual(wf(activity(n, [['A', 'D'], ['D', 'Y', 'yes'], ['D', 'N']])), ['WF-V005:WARN:D'], 'branch without guard')
  assert.deepEqual(wf(activity(n, [['A', 'D'], ['D', 'Y', 'yes'], ['D', 'N', '[Yes]']])), ['WF-V005:WARN:D'], 'duplicate guard')
  assert.deepEqual(wf(activity(n, [['A', 'D']])), ['WF-V005:WARN:D'], 'no branch')
  assert.match(run(activity(n, [['A', 'D'], ['D', 'Y', 'yes'], ['D', 'N']]))[0].detail, /"N" \[no guard\]/)
})

test('WF-V006: ForkNode / JoinNode cardinalities, missing connections included', () => {
  const n = [['A', 'UMLAction', 'A'], ['B', 'UMLAction', 'B'], ['C', 'UMLAction', 'C'], ['K', 'UMLForkNode', 'K'], ['J', 'UMLJoinNode', 'J']]
  assert.deepEqual(wf(activity(n, [['A', 'K'], ['K', 'B'], ['K', 'C'], ['B', 'J'], ['C', 'J'], ['J', 'A']])), [], 'valid (A has a single incoming flow)')
  assert.deepEqual(wf(activity(n, [['A', 'K'], ['C', 'K'], ['K', 'B'], ['K', 'J'], ['B', 'J'], ['J', 'A']])), ['WF-V006:ERROR:K'], 'fork with two incoming flows')
  assert.deepEqual(wf(activity(n, [['K', 'B'], ['K', 'C'], ['B', 'J'], ['C', 'J'], ['J', 'A']])), ['WF-V006:ERROR:K'], 'fork without incoming flow')
  assert.deepEqual(wf(activity(n, [['A', 'K'], ['K', 'B'], ['K', 'C'], ['B', 'J'], ['C', 'J'], ['J', 'A'], ['J', 'B']])).filter(f => f.includes(':J')), ['WF-V006:ERROR:J'], 'join with two outgoing flows')
  assert.deepEqual(wf(activity(n, [['A', 'K'], ['K', 'B'], ['K', 'C'], ['B', 'J'], ['C', 'J']])), ['WF-V006:ERROR:J'], 'join without outgoing flow')
  assert.deepEqual(wf(activity(n, [['A', 'K'], ['K', 'B'], ['B', 'J'], ['C', 'J'], ['J', 'A']])), ['WF-V006:WARN:K'], 'fork with one branch')
  assert.deepEqual(wf(activity(n, [['A', 'K'], ['K', 'B'], ['K', 'C'], ['B', 'J'], ['J', 'A']])), ['WF-V006:WARN:J'], 'join with one branch (C not connected)')
})

test('WF-V007: initial and final node connections', () => {
  const n = [['I', 'UMLInitialNode', 'Start'], ['A', 'UMLAction', 'A'], ['O', 'UMLObjectNode', 'Data'], ['E', 'UMLActivityFinalNode', 'End'], ['F', 'UMLFlowFinalNode', 'Stop']]
  assert.deepEqual(wf(activity(n, [['I', 'A'], ['A', 'E']])), [])
  assert.deepEqual(wf(activity(n, [['I', 'A'], ['A', 'I'], ['A', 'E']])).filter(f => f.includes('Start')), ['WF-V007:ERROR:Start'], 'incoming flow to the initial node')
  assert.deepEqual(wf(activity(n, [['I', 'O', null, 'UMLObjectFlow'], ['O', 'A', null, 'UMLObjectFlow'], ['A', 'E']])), ['WF-V007:ERROR:Start'], 'ObjectFlow out of the initial node')
  assert.deepEqual(wf(activity(n, [['I', 'A'], ['A', 'E'], ['E', 'F']])), ['WF-V007:ERROR:End'], 'flow out of an activity final node')
  assert.deepEqual(wf(activity(n, [['I', 'A'], ['A', 'F'], ['F', 'E']])), ['WF-V007:ERROR:Stop'], 'flow out of a flow final node')
})

test('WF-V009: implicit fork on an Action; incoming control flows are an implicit convergence (WF-008), not reported', () => {
  const n = [['A', 'UMLAction', 'A'], ['B', 'UMLAction', 'B'], ['C', 'UMLAction', 'Rework'], ['O', 'UMLObjectNode', 'Data'], ['P', 'UMLStructuredActivityNode', 'Block']]
  assert.deepEqual(RULES.filter(r => r.id === 'WF-V008'), [], 'WF-V008 is retired')
  assert.deepEqual(wf(activity(n, [['A', 'C'], ['O', 'C', null, 'UMLObjectFlow'], ['C', 'B'], ['C', 'O', null, 'UMLObjectFlow']])), [], 'one control flow each way plus data flows')
  assert.deepEqual(wf(activity(n, [['A', 'C'], ['B', 'C'], ['C', 'P']])), [], 'two incoming control flows: convergence')
  assert.deepEqual(wf(activity(n, [['A', 'P'], ['B', 'P'], ['P', 'C']])), [], 'structured node: convergence too')
  assert.deepEqual(wf(activity(n, [['A', 'C'], ['C', 'B', 'ok'], ['C', 'P', 'ko']])), ['WF-V009:WARN:Rework'], 'guards on an implicit fork')
  assert.match(run(activity(n, [['A', 'C'], ['C', 'B', 'ok'], ['C', 'P', 'ko']]))[0].detail, /"B" \[ok\], "Block" \[ko\]/)
})

test('WF-V010: elements of a drawn Activity without any view are reported, never removed', () => {
  const n = [['I', 'UMLInitialNode', 'Start'], ['A', 'UMLAction', 'Visible'], ['H', 'UMLAction', 'Hidden'], ['E', 'UMLActivityFinalNode', 'End']]
  const f = [['I', 'A'], ['A', 'E'], ['A', 'H'], ['H', 'E']]
  // Hidden action and its two flows (F2, F3) have no view.
  const json = activity(n, f, { views: ['I', 'A', 'E', 'F0', 'F1'] })
  const hidden = run(json).filter(r => r.ruleId === 'WF-V010')
  assert.deepEqual(hidden.map(r => r.elem.name || r.elem._id).sort(), ['F2', 'F3', 'Hidden'])
  assert.ok(hidden.every(r => r.severity === 'WARN'))
  assert.match(hidden.find(r => r.elem._id === 'F2').detail, /flow "Visible" -> "Hidden"/)
  const model = loadJson(json)
  validate(model.elements)
  assert.ok(model.byId.get('H') && model.byId.get('F2'), 'validation never deletes anything')
  assert.deepEqual(wf(activity(n, f)).filter(x => x.startsWith('WF-V010')), [], 'an undrawn Activity (pure model) is not reported')
  assert.deepEqual(wf(activity(n, f, { views: true })).filter(x => x.startsWith('WF-V010')), [])
})

test('WF-V010: a view in any diagram of the project counts, including diagrams owned elsewhere', () => {
  const m = makeModel()
  const act = { _type: 'UMLActivity', _id: 'ACT', _parent: { $ref: m.model._id }, name: 'Flow', nodes: [], edges: [], groups: [], ownedElements: [] }
  act.nodes.push({ _type: 'UMLAction', _id: 'A', _parent: { $ref: 'ACT' }, name: 'A' })
  m.model.ownedElements.push(act)
  m.model.ownedElements.push({ _type: 'UMLActivityDiagram', _id: 'DG', _parent: { $ref: m.model._id }, name: 'Elsewhere', ownedViews: [{ _type: 'UMLActionView', _id: 'V', _parent: { $ref: 'DG' }, model: { $ref: 'A' } }] })
  assert.deepEqual(wf(JSON.stringify(m.json())), [])
})

test('diagnostics identify the Activity, the element, its UML id and give an actionable detail', () => {
  const json = activity([['A', 'UMLAction', 'A'], ['B', 'UMLAction', 'B'], ['M', 'UMLMergeNode', 'Merge']], [['A', 'M'], ['B', 'M'], ['M', 'A'], ['M', 'B']])
  const r = run(json).find(x => x.ruleId === 'WF-V003')
  assert.equal(r.severity, 'ERROR')
  assert.equal(r.id, 'M')
  assert.equal(r.activity.name, 'Flow')
  assert.match(r.message, /DecisionNode/)
  assert.equal(r.detail, '2 outgoing flow(s) to "A", "B"')
  const v = inspect(loadJson(json)).validation.find(x => x.rule === 'WF-V003')
  assert.deepEqual(Object.keys(v), ['rule', 'severity', 'element', 'id', 'activity', 'message', 'detail'])
  assert.equal(v.activity, 'Flow')
})

test('each run sees the current model: no stale cache after an in-place edit (StarUML renderer)', () => {
  const model = loadJson(activity([['A', 'UMLAction', 'A'], ['B', 'UMLAction', 'B'], ['C', 'UMLAction', 'C'], ['M', 'UMLMergeNode', 'M']], [['A', 'M'], ['B', 'M'], ['M', 'C']]))
  const codes = () => validate(model.elements).filter(r => r.ruleId.startsWith('WF-V0')).map(r => `${r.ruleId}:${r.severity}`)
  assert.deepEqual(codes(), [])
  const act = model.byId.get('ACT')
  const extra = { _type: 'UMLControlFlow', _id: 'NEW', _parent: act, source: model.byId.get('M'), target: model.byId.get('A'), guard: 'again' }
  act.edges.push(extra)
  model.elements.push(extra)
  assert.deepEqual(codes(), ['WF-V003:ERROR'], 'the added flow is seen by the next run')
  act.edges.pop()
  model.elements.pop()
  assert.deepEqual(codes(), [], 'and its removal too')
})

test('StarUML Validation panel path: rule.check(elem) without context gives the same verdicts', () => {
  // The panel calls constraint(target) on a freshly loaded model (main process).
  const json = activity(VALID_NODES, [...VALID_FLOWS, ['M1', 'A6'], ['A2', 'A4']], { views: ['I', 'A1'] })
  const fromValidate = run(json).map(r => `${r.ruleId}:${r.severity}:${r.id}`).sort()
  const fresh = loadJson(json)
  const fromPanel = []
  for (const elem of fresh.elements) {
    for (const rule of RULES.filter(r => /^WF-V0(0[2-9]|10)$/.test(r.id))) {
      if (rule.appliesTo.some(t => require('../lib/rules').isA(elem, t)) && !rule.check(elem)) fromPanel.push(`${rule.id}:${rule.severity}:${elem._id}`)
    }
  }
  assert.ok(fromValidate.length > 3)
  assert.deepEqual(fromPanel.sort(), fromValidate)
})

test('performance: a large drawn Activity validates quickly', () => {
  const N = 3000
  const nodes = [['I', 'UMLInitialNode', 'Start']]
  const flows = []
  let prev = 'I'
  for (let i = 0; i < N; i++) {
    nodes.push(['N' + i, 'UMLAction', 'Step ' + i])
    flows.push([prev, 'N' + i])
    prev = 'N' + i
  }
  nodes.push(['E', 'UMLActivityFinalNode', 'End'])
  flows.push([prev, 'E'])
  const model = loadJson(activity(nodes, flows, { views: true }))
  const t0 = process.hrtime.bigint()
  const results = validate(model.elements)
  const ms = Number(process.hrtime.bigint() - t0) / 1e6
  assert.deepEqual(results.filter(r => r.ruleId.startsWith('WF-')), [])
  assert.ok(ms < 2000, `validation took ${ms.toFixed(0)} ms for ${N} actions`)
  console.log(`# performance: ${nodes.length} nodes, ${flows.length} flows, ${2 * flows.length + nodes.length + 1} views: ${ms.toFixed(0)} ms`)
})

test('non-regression: StarUML reference models raise no graph finding', () => {
  for (const f of ['examples/workflows/support-workflow.mdj', 'examples/workflows/support-workflow-represents.mdj', 'examples/acceptance/knowhere-acceptance.mdj']) {
    const findings = validate(loadJson(fs.readFileSync(path.join(REPO, f), 'utf8')).elements).filter(r => /^WF-V0(0[2-9]|10)$/.test(r.ruleId))
    assert.deepEqual(findings.map(r => r.ruleId), [], f)
  }
})

// --- WF-V011: suspicious synchronisation (heuristic, phase 2) ----------------
const sync = json => validate(loadJson(json).elements).filter(r => r.ruleId === 'WF-V011')
const syncNames = json => sync(json).map(r => r.elem.name).sort()
const n = (...ids) => ids.map(([id, t]) => [id, t, id])
const A = 'UMLAction'

test('WF-V011 true positives: Join after alternatives, Merge after parallel branches', () => {
  // Join fed by both outcomes of one Decision: only one can arrive.
  assert.deepEqual(syncNames(activity(n(['D', 'UMLDecisionNode'], ['X', A], ['Y', A], ['J', 'UMLJoinNode'], ['Z', A]),
    [['D', 'X', 'yes'], ['D', 'Y', 'no'], ['X', 'J'], ['Y', 'J'], ['J', 'Z']])), ['J'])
  // Merge fed by both branches of one ForkNode: Z runs twice.
  assert.deepEqual(syncNames(activity(n(['F', 'UMLForkNode'], ['X', A], ['Y', A], ['M', 'UMLMergeNode'], ['Z', A]),
    [['F', 'X'], ['F', 'Y'], ['X', 'M'], ['Y', 'M'], ['M', 'Z']])), ['M'])
  // Fork feeding a merge directly and through an action, as observed in a real model.
  assert.deepEqual(syncNames(activity(n(['S', A], ['F', 'UMLForkNode'], ['T', A], ['M', 'UMLMergeNode'], ['Z', A]),
    [['S', 'F'], ['F', 'M'], ['F', 'T'], ['T', 'M'], ['M', 'Z']])), ['M'])
  // Implicit fork: an Action with two outgoing control flows.
  assert.deepEqual(syncNames(activity(n(['S', A], ['X', A], ['Y', A], ['M', 'UMLMergeNode'], ['Z', A]),
    [['S', 'X'], ['S', 'Y'], ['X', 'M'], ['Y', 'M'], ['M', 'Z']])), ['M'])
  // Nested forks (real-model shape): F -> M and F -> T, where T itself forks
  // to M and to a Join. M still receives two parallel tokens from F.
  assert.deepEqual(syncNames(activity(n(['S', A], ['F', 'UMLForkNode'], ['T', A], ['M', 'UMLMergeNode'], ['Z', A], ['J', 'UMLJoinNode']),
    [['S', 'F'], ['F', 'M'], ['F', 'T'], ['T', 'M'], ['T', 'J'], ['M', 'Z'], ['Z', 'J']])), ['M'])
  const r = sync(activity(n(['D', 'UMLDecisionNode'], ['X', A], ['Y', A], ['J', 'UMLJoinNode']), [['D', 'X', 'yes'], ['D', 'Y', 'no'], ['X', 'J'], ['Y', 'J']]))[0]
  assert.equal(r.severity, 'WARN')
  assert.match(r.detail, /alternative branches of Decision "D": "[XY]" \[(yes|no)\] and "[XY]" \[(yes|no)\]/)
})

test('WF-V011 does not fire on correct synchronisations (potential false positives)', () => {
  const cases = {
    'fork / join': [n(['F', 'UMLForkNode'], ['X', A], ['Y', A], ['J', 'UMLJoinNode']), [['F', 'X'], ['F', 'Y'], ['X', 'J'], ['Y', 'J']]],
    'decision / merge': [n(['D', 'UMLDecisionNode'], ['X', A], ['Y', A], ['M', 'UMLMergeNode']), [['D', 'X', 'a'], ['D', 'Y', 'b'], ['X', 'M'], ['Y', 'M']]],
    // a rework loop (decision + merge) inside one parallel branch
    'loop inside a fork branch': [n(['F', 'UMLForkNode'], ['M1', 'UMLMergeNode'], ['X', A], ['D', 'UMLDecisionNode'], ['Y', A], ['J', 'UMLJoinNode']),
      [['F', 'M1'], ['M1', 'X'], ['X', 'D'], ['D', 'M1', 'ko'], ['D', 'J', 'ok'], ['F', 'Y'], ['Y', 'J']]],
    // a fork / join region repeated by an outer loop
    'fork/join inside a loop': [n(['S', A], ['M', 'UMLMergeNode'], ['F', 'UMLForkNode'], ['X', A], ['Y', A], ['J', 'UMLJoinNode'], ['D', 'UMLDecisionNode'], ['E', 'UMLActivityFinalNode']),
      [['S', 'M'], ['M', 'F'], ['F', 'X'], ['F', 'Y'], ['X', 'J'], ['Y', 'J'], ['J', 'D'], ['D', 'M', 'again'], ['D', 'E', 'done']]],
    // alternatives that reconverge with a merge before the join
    'decision closed before the join': [n(['F', 'UMLForkNode'], ['D', 'UMLDecisionNode'], ['X', A], ['Y', A], ['M', 'UMLMergeNode'], ['Z', A], ['J', 'UMLJoinNode']),
      [['F', 'D'], ['D', 'X', 'a'], ['D', 'Y', 'b'], ['X', 'M'], ['Y', 'M'], ['M', 'J'], ['F', 'Z'], ['Z', 'J']]],
    // implicit fork (Action with two outgoing control flows) under a loop decision
    'implicit fork under a loop': [n(['S', A], ['M', 'UMLMergeNode'], ['D', 'UMLDecisionNode'], ['P', A], ['X', A], ['Y', A], ['J', 'UMLJoinNode'], ['Q', A]),
      [['S', 'M'], ['M', 'D'], ['D', 'P', 'go'], ['D', 'Q', 'retry'], ['Q', 'M'], ['P', 'X'], ['P', 'Y'], ['X', 'J'], ['Y', 'J']]]
  }
  for (const [name, [nodes, flows]] of Object.entries(cases)) assert.deepEqual(syncNames(activity(nodes, flows)), [], name)
  assert.deepEqual(syncNames(activity(VALID_NODES, VALID_FLOWS, { views: true })), [], 'reference well-formed workflow')
})

test('WF-V011 limits: detection through a second decision, no detection behind a fork (documented)', () => {
  // D -> [a] X -> J ; D -> [b] D2 -> [c] Y -> J : the walk from Y passes D2 and
  // still reaches D through [b]: detected.
  assert.deepEqual(syncNames(activity(n(['D', 'UMLDecisionNode'], ['X', A], ['D2', 'UMLDecisionNode'], ['Y', A], ['W', A], ['J', 'UMLJoinNode']),
    [['D', 'X', 'a'], ['D', 'D2', 'b'], ['D2', 'Y', 'c'], ['D2', 'W', 'd'], ['X', 'J'], ['Y', 'J']])), ['J'])
  // A deadlock reached through a fork is NOT detected, by design (walks stop at forks).
  assert.deepEqual(syncNames(activity(n(['D', 'UMLDecisionNode'], ['X', A], ['F', 'UMLForkNode'], ['Y', A], ['W', A], ['J', 'UMLJoinNode']),
    [['D', 'X', 'a'], ['D', 'F', 'b'], ['F', 'Y'], ['F', 'W'], ['X', 'J'], ['Y', 'J']])), [], 'false negative behind a fork')
})

// --- WF-008: implicit convergence of control flows into an Action -----------
// Every graph rule except the retired WF-V008, and the implicit convergence
// cases only reported by WF-V011.
const all = json => validate(loadJson(json).elements).filter(r => /^WF-V0(0[2-9]|1[01])$/.test(r.ruleId))
  .map(r => `${r.ruleId}:${r.severity}:${r.elem.name}`).sort()

test('WF-008 (1): alternative paths converging on an Action are legitimate', () => {
  // Decision branches meeting again on "Answer", without MergeNode.
  assert.deepEqual(all(activity(n(['I', 'UMLInitialNode'], ['D', 'UMLDecisionNode'], ['X', A], ['Y', A], ['Answer', A], ['E', 'UMLActivityFinalNode']),
    [['I', 'D'], ['D', 'X', 'simple'], ['D', 'Y', 'complex'], ['X', 'Answer'], ['Y', 'Answer'], ['Answer', 'E']])), [])
  // Same with an explicit MergeNode: still allowed.
  assert.deepEqual(all(activity(n(['I', 'UMLInitialNode'], ['D', 'UMLDecisionNode'], ['X', A], ['Y', A], ['M', 'UMLMergeNode'], ['Answer', A], ['E', 'UMLActivityFinalNode']),
    [['I', 'D'], ['D', 'X', 'simple'], ['D', 'Y', 'complex'], ['X', 'M'], ['Y', 'M'], ['M', 'Answer'], ['Answer', 'E']])), [])
})

test('WF-008 (2): a correction loop returning directly to an Action is legitimate', () => {
  // Build -> QC -> [fail] Build (rework) | [pass] End : no MergeNode needed.
  assert.deepEqual(all(activity(n(['I', 'UMLInitialNode'], ['Build', A], ['QC', 'UMLDecisionNode'], ['E', 'UMLActivityFinalNode']),
    [['I', 'Build'], ['Build', 'QC'], ['QC', 'Build', 'QC fail'], ['QC', 'E', 'QC pass']])), [])
  // Several correction loops returning to the same Action.
  assert.deepEqual(all(activity(n(['I', 'UMLInitialNode'], ['Prepare', A], ['Review', 'UMLDecisionNode'], ['Fix', A], ['Approve', 'UMLDecisionNode'], ['E', 'UMLActivityFinalNode']),
    [['I', 'Prepare'], ['Prepare', 'Review'], ['Review', 'Fix', 'incomplete'], ['Fix', 'Prepare'], ['Review', 'Approve', 'complete'], ['Approve', 'Prepare', 'rejected'], ['Approve', 'E', 'approved']])), [])
})

test('WF-008 (3): fork branches synchronised by an explicit JoinNode before an Action', () => {
  assert.deepEqual(all(activity(n(['I', 'UMLInitialNode'], ['F', 'UMLForkNode'], ['X', A], ['Y', A], ['J', 'UMLJoinNode'], ['Report', A], ['E', 'UMLActivityFinalNode']),
    [['I', 'F'], ['F', 'X'], ['F', 'Y'], ['X', 'J'], ['Y', 'J'], ['J', 'Report'], ['Report', 'E']])), [])
})

test('WF-008 (4): fork branches converging on an Action without JoinNode are a WF-V011 warning', () => {
  const json = activity(n(['I', 'UMLInitialNode'], ['F', 'UMLForkNode'], ['X', A], ['Y', A], ['Report', A], ['E', 'UMLActivityFinalNode']),
    [['I', 'F'], ['F', 'X'], ['F', 'Y'], ['X', 'Report'], ['Y', 'Report'], ['Report', 'E']])
  assert.deepEqual(all(json), ['WF-V011:WARN:Report'])
  assert.match(sync(json)[0].detail, /parallel branches of "F": "[XY]" and "[XY]"/)
  // Also when the parallel branches come from an implicit fork (Action with two outgoing control flows).
  assert.deepEqual(all(activity(n(['I', 'UMLInitialNode'], ['S', A], ['X', A], ['Y', A], ['Report', A]),
    [['I', 'S'], ['S', 'X'], ['S', 'Y'], ['X', 'Report'], ['Y', 'Report']])), ['WF-V009:WARN:S', 'WF-V011:WARN:Report'])
  // Data (ObjectFlows) from parallel branches into an Action is not a control convergence.
  assert.deepEqual(all(activity(n(['I', 'UMLInitialNode'], ['F', 'UMLForkNode'], ['X', A], ['Y', A], ['J', 'UMLJoinNode'], ['Report', A]),
    [['I', 'F'], ['F', 'X'], ['F', 'Y'], ['X', 'J'], ['Y', 'J'], ['J', 'Report'], ['X', 'Report', null, 'UMLObjectFlow'], ['Y', 'Report', null, 'UMLObjectFlow']])), [])
})

test('WF-008 (5): successive activations of the same Action (iteration) are not reported', () => {
  // Select -> Execute -> [remaining] Select ; [done] End : Select and Execute run once per task.
  assert.deepEqual(all(activity(n(['I', 'UMLInitialNode'], ['Plan', A], ['Select', A], ['Execute', A], ['More', 'UMLDecisionNode'], ['E', 'UMLActivityFinalNode']),
    [['I', 'Plan'], ['Plan', 'Select'], ['Select', 'Execute'], ['Execute', 'More'], ['More', 'Select', 'task remaining'], ['More', 'E', 'all done']])), [])
  // A fork/join region repeated by an outer loop that re-enters an Action directly.
  assert.deepEqual(all(activity(n(['I', 'UMLInitialNode'], ['Start', A], ['F', 'UMLForkNode'], ['X', A], ['Y', A], ['J', 'UMLJoinNode'], ['D', 'UMLDecisionNode'], ['E', 'UMLActivityFinalNode']),
    [['I', 'Start'], ['Start', 'F'], ['F', 'X'], ['F', 'Y'], ['X', 'J'], ['Y', 'J'], ['J', 'D'], ['D', 'Start', 'again'], ['D', 'E', 'done']])), [])
})

test('WF-008 (6): the other rules are preserved', () => {
  // A MergeNode used as a decision is still an ERROR, a Join after alternatives still a WARN,
  // and a guarded implicit fork still a WF-V009 warning.
  assert.deepEqual(all(activity(n(['A', A], ['B', A], ['M', 'UMLMergeNode'], ['C', A]), [['A', 'M'], ['B', 'M'], ['M', 'C'], ['M', 'A', 'retry']])), ['WF-V003:ERROR:M'])
  assert.deepEqual(syncNames(activity(n(['D', 'UMLDecisionNode'], ['X', A], ['Y', A], ['J', 'UMLJoinNode']), [['D', 'X', 'a'], ['D', 'Y', 'b'], ['X', 'J'], ['Y', 'J']])), ['J'])
  assert.deepEqual(all(activity(n(['A', A], ['B', A], ['C', A]), [['A', 'B', 'x'], ['A', 'C', 'y']])), ['WF-V009:WARN:A'])
  assert.deepEqual(all(activity(VALID_NODES, VALID_FLOWS, { views: true })), [])
})

test('WF-V011 on the StarUML reference models: no warning', () => {
  for (const f of ['examples/workflows/support-workflow.mdj', 'examples/workflows/support-workflow-represents.mdj', 'examples/acceptance/knowhere-acceptance.mdj']) {
    assert.deepEqual(sync(fs.readFileSync(path.join(REPO, f), 'utf8')).map(r => r.elem.name), [], f)
  }
})
