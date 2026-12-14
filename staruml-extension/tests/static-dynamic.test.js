// Static / dynamic consistency: WF-V014, WF-V015 (WF-010, D-CALL-1), KH-V001
// and the informative mdj-inspect section toolCalls.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const { validate } = require('../lib/rules')
const { loadJson } = require('../tools/mdj-loader')
const { inspect } = require('../tools/mdj-inspect')
const { makeModel } = require('./fixture')

const REPO = path.join(__dirname, '..', '..')

// Model: «Agent» Architecte, «Tool» GestionProjet (operation lireMilestone),
// Activity MissionDeveloppement calling Activity PreparerMilestone.
// opts.action: extra fields of the Action "Step"; opts.requires: Requires Tool
// Architecte -> GestionProjet; opts.lane: Action inside a partition
// representing Architecte.
function model (opts = {}) {
  const m = makeModel()
  const agent = m.element('agent', 'Architecte', { mission: 'Plan the work.' })
  const tool = m.element('tool', 'GestionProjet', { capability: 'Manage project data.' })
  tool.operations = [{ _type: 'UMLOperation', _id: 'OP', _parent: { $ref: tool._id }, name: 'lireMilestone' }]
  if (opts.requires) m.relation('UMLDependency', agent, tool)
  const sub = { _type: 'UMLActivity', _id: 'SUB', _parent: { $ref: m.model._id }, name: 'PreparerMilestone', nodes: [], edges: [], groups: [] }
  const act = { _type: 'UMLActivity', _id: 'ACT', _parent: { $ref: m.model._id }, name: 'MissionDeveloppement', nodes: [], edges: [], groups: [] }
  m.model.ownedElements.push(sub, act)
  const lane = opts.lane ? { _type: 'UMLActivityPartition', _id: 'P', _parent: { $ref: 'ACT' }, name: 'Architecte', nodes: [], tags: [{ _type: 'Tag', _id: 'PT', _parent: { $ref: 'P' }, name: 'represents', kind: 'reference', reference: { $ref: agent._id } }] } : null
  if (lane) act.groups.push(lane)
  const step = { _type: 'UMLAction', _id: 'A1', _parent: { $ref: lane ? 'P' : 'ACT' }, name: 'Step', ...(opts.action || {}) }
  ;(lane || act).nodes.push(step)
  return JSON.stringify(m.json())
}
const ref = id => ({ $ref: id })
const codes = json => validate(loadJson(json).elements).filter(r => /^(WF-V01[45]|KH-V001)$/.test(r.ruleId)).map(r => `${r.ruleId}:${r.severity}`).sort()
const detail = (json, id) => validate(loadJson(json).elements).find(r => r.ruleId === id).detail
const stepNode = json => inspect(loadJson(json)).workflows.find(w => w.name === 'MissionDeveloppement').nodes.find(n => n.name === 'Step')

test('WF-V014: a callOperation Action needs an existing operation', () => {
  assert.deepEqual(codes(model({ action: { kind: 'callOperation', target: ref('OP') } })), [])
  assert.deepEqual(codes(model({ action: { kind: 'callOperation' } })), ['WF-V014:ERROR'], 'operation deleted: StarUML resets the target to null')
  assert.equal(detail(model({ action: { kind: 'callOperation' } }), 'WF-V014'), 'no target')
  assert.deepEqual(codes(model({ action: { kind: 'callOperation', target: ref('SUB') } })), ['WF-V014:ERROR'], 'target is not an operation')
  assert.deepEqual(codes(model({ action: { kind: 'callOperation', target: ref('GONE') } })), ['KH-V001:ERROR', 'WF-V014:ERROR'], 'dangling target (edited outside StarUML)')
  assert.deepEqual(codes(model({ action: { kind: 'opaque' } })), [], 'an opaque step needs nothing')
})

test('WF-V015 / D-CALL-1: subactivity is decisive, kind opaque or callBehavior', () => {
  // Native StarUML call: Activity dropped on the diagram -> kind left opaque (absent).
  assert.deepEqual(codes(model({ action: { subactivity: ref('SUB') } })), [])
  assert.deepEqual(stepNode(model({ action: { subactivity: ref('SUB') } })).calls.name, 'PreparerMilestone')
  assert.deepEqual(codes(model({ action: { kind: 'opaque', subactivity: ref('SUB') } })), [])
  assert.deepEqual(codes(model({ action: { kind: 'callBehavior', subactivity: ref('SUB') } })), [])
  // Contradictions: ERROR, and no call reported by mdj-inspect.
  const both = model({ action: { kind: 'callOperation', target: ref('OP'), subactivity: ref('SUB') } })
  assert.deepEqual(codes(both), ['WF-V015:ERROR'])
  assert.match(detail(both, 'WF-V015'), /both an operation \(lireMilestone\) and a subactivity/)
  assert.equal('calls' in stepNode(both), false)
  assert.deepEqual(codes(model({ action: { kind: 'sendSignal', subactivity: ref('SUB') } })), ['WF-V015:ERROR'])
  assert.deepEqual(codes(model({ action: { kind: 'opaque', target: ref('OP'), subactivity: ref('SUB') } })), ['WF-V015:ERROR'])
  assert.deepEqual(codes(model({ action: { kind: 'callBehavior' } })), ['WF-V015:ERROR'], 'callBehavior without subactivity')
  assert.equal(detail(model({ action: { kind: 'callBehavior' } }), 'WF-V015'), 'callBehavior without subactivity')
})

test('KH-V001: a reference to a missing element is an ERROR, in model elements and views alike', () => {
  const m = makeModel()
  const a = m.element('agent', 'A', { mission: 'x' })
  a.ownedElements.push({ _type: 'UMLDependency', _id: 'D1', _parent: { $ref: a._id }, source: { $ref: a._id }, target: { $ref: 'DELETED' } })
  m.model.ownedElements.push({ _type: 'UMLClassDiagram', _id: 'DG', _parent: { $ref: m.model._id }, name: 'D', ownedViews: [{ _type: 'UMLClassView', _id: 'V1', _parent: { $ref: 'DG' }, model: { $ref: 'ALSO-DELETED' } }] })
  const res = validate(loadJson(m.json()).elements).filter(r => r.ruleId === 'KH-V001')
  assert.deepEqual(res.map(r => r.id).sort(), ['D1', 'V1'])
  assert.equal(res.find(r => r.id === 'D1').detail, 'target -> DELETED')
  assert.equal(res.find(r => r.id === 'V1').detail, 'model -> ALSO-DELETED')
})

test('KH-V001 raises nothing on StarUML-saved models (profiles, views and imported elements included)', () => {
  const dirs = ['examples/acceptance', 'examples/workflows', 'examples/interactions', 'examples/state-machines', 'examples/deployment']
  const files = dirs.flatMap(d => fs.readdirSync(path.join(REPO, d)).filter(f => f.endsWith('.mdj')).map(f => path.join(REPO, d, f)))
  assert.ok(files.length >= 8)
  for (const f of files) {
    const hits = validate(loadJson(fs.readFileSync(f, 'utf8')).elements).filter(r => r.ruleId === 'KH-V001')
    assert.deepEqual(hits.map(r => r.detail), [], f)
  }
})

test('mdj-inspect toolCalls: behavioural Tool calls with their caller, never a finding', () => {
  const call = { kind: 'callOperation', target: ref('OP') }
  const withDep = inspect(loadJson(model({ action: call, lane: true, requires: true })))
  assert.deepEqual(withDep.toolCalls.map(c => [c.view, c.in, c.element.name, c.caller.name, c.tool.name, c.operation, c.requiresTool]),
    [['workflow', 'MissionDeveloppement', 'Step', 'Architecte', 'GestionProjet', 'lireMilestone', true]])
  // Without Requires Tool: reported for review, but no validation finding (WF-005).
  const noDep = inspect(loadJson(model({ action: call, lane: true })))
  assert.equal(noDep.toolCalls[0].requiresTool, false)
  assert.deepEqual(noDep.validation, [])
  // Outside any represented partition: unspecified caller.
  const free = inspect(loadJson(model({ action: call }))).toolCalls[0]
  assert.equal(free.caller, null)
  assert.equal(free.requiresTool, null)
  // Calls of a non-Tool operation and of sub-activities are not Tool calls.
  assert.deepEqual(inspect(loadJson(model({ action: { subactivity: ref('SUB') } }))).toolCalls, [])
})

test('mdj-inspect toolCalls: interaction messages to a «Tool», replies excluded', () => {
  const m = makeModel()
  const agent = m.element('agent', 'SupportAgent', { mission: 'x' })
  const tool = m.element('tool', 'CRMLookup', { capability: 'x' })
  tool.operations = [{ _type: 'UMLOperation', _id: 'GET', _parent: { $ref: tool._id }, name: 'getCustomer' }]
  m.relation('UMLDependency', agent, tool)
  m.interaction(null, { agent, tool }, [['agent', 'tool', 'getCustomer', { signature: { $ref: 'GET' } }], ['tool', 'agent', 'result', { messageSort: 'reply' }], ['agent', 'tool', 'ping']])
  const calls = inspect(loadJson(m.json())).toolCalls
  assert.deepEqual(calls.map(c => [c.view, c.element.name, c.caller.name, c.tool.name, c.operation, c.requiresTool]),
    [['interaction', 'getCustomer', 'SupportAgent', 'CRMLookup', 'getCustomer', true], ['interaction', 'ping', 'SupportAgent', 'CRMLookup', null, true]])
})
