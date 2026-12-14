// State machines — specs/45-mappings-uml/state-machine.md
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const { RULES, validate, isA } = require('../lib/rules')
const { loadJson } = require('../tools/mdj-loader')
const { inspect } = require('../tools/mdj-inspect')
const { makeModel } = require('./fixture')

const REPO = path.join(__dirname, '..', '..')
const findings = json => validate(loadJson(json).elements).map(r => `${r.ruleId}:${r.severity}`).sort()

// StarUML-shaped state machine owned by `owner` (Agent by default).
function lifecycle (opts = {}) {
  const m = makeModel()
  const agent = m.element('agent', 'SupportAgent', { mission: 'Answer support requests.' })
  const tool = m.element('tool', 'CRMLookup', { capability: 'Look up CRM records.' })
  tool.operations = [{ _type: 'UMLOperation', _id: 'OP1', _parent: { $ref: tool._id }, name: 'getCustomer' }]
  const owner = opts.ownedByPackage ? m.model : agent
  const sm = { _type: 'UMLStateMachine', _id: 'SM', _parent: { $ref: owner._id }, name: 'Lifecycle', regions: [] }
  ;(owner.ownedElements = owner.ownedElements || []).push(sm)
  const region = { _type: 'UMLRegion', _id: 'R', _parent: { $ref: sm._id }, vertices: [], transitions: [] }
  sm.regions.push(region)
  const v = (id, type, name, extra = {}) => { const x = { _type: type, _id: id, _parent: { $ref: region._id }, ...(name ? { name } : {}), ...extra }; region.vertices.push(x); return x }
  v('I', 'UMLPseudostate', null, { kind: 'initial' })
  v('IDLE', 'UMLState', 'Idle')
  const processing = v('PROC', 'UMLState', 'Processing', {
    entryActivities: [{ _type: 'UMLOpaqueBehavior', _id: 'B1', _parent: { $ref: 'PROC' }, name: 'loadContext' }],
    regions: [{ _type: 'UMLRegion', _id: 'R2', _parent: { $ref: 'PROC' }, vertices: [{ _type: 'UMLState', _id: 'SUB', _parent: { $ref: 'R2' }, name: 'Analysing' }], transitions: [] }]
  })
  v('CH', 'UMLPseudostate', null, { kind: 'choice' })
  v('WAIT', 'UMLState', 'WaitingForApproval')
  v('FAIL', 'UMLState', 'Failed')
  v('END', 'UMLFinalState', null)
  let n = 0
  // Ids prefixed 'SMX' to avoid collisions with makeModel ids ('T1', 'T2', ...).
  const t = (s, tgt, extra = {}) => region.transitions.push({ _type: 'UMLTransition', _id: 'SMX-T' + (++n), _parent: { $ref: region._id }, source: { $ref: s }, target: { $ref: tgt }, ...extra })
  const ev = (name, extra = {}) => ({ _type: 'UMLEvent', _id: 'SMX-E-' + name, name, ...extra })
  t('I', 'IDLE')
  t('IDLE', 'PROC', { triggers: [ev('requestReceived', { kind: 'call', targetOperation: { $ref: 'OP1' } })] })
  t('PROC', 'CH', { triggers: [ev('analysisDone')] })
  t('CH', 'WAIT', { guard: 'needsHumanApproval' })
  t('PROC', 'FAIL', { triggers: [ev('fatalError')], effects: [{ _type: 'UMLOpaqueBehavior', _id: 'SMX-EF', name: 'logError' }] })
  t('FAIL', 'END')
  if (opts.dangling) region.transitions.push({ _type: 'UMLTransition', _id: 'SMX-TX', _parent: { $ref: region._id }, source: { $ref: 'IDLE' }, target: null })
  if (opts.namedOnly) t('WAIT', 'IDLE', { name: 'approved' })
  void processing
  return JSON.stringify(m.json())
}

test('state machine spec identifiers are present in /specs', () => {
  const spec = fs.readFileSync(path.join(REPO, 'specs/45-mappings-uml/state-machine.md'), 'utf8')
  for (const id of ['SM-001', 'SM-002', 'SM-003', 'SM-004']) assert.ok(spec.includes(id), id)
  const ids = RULES.filter(r => r.id.startsWith('SM-')).map(r => r.id)
  assert.deepEqual(ids, ['SM-V001', 'SM-V002'])
  for (const id of ids) assert.ok(spec.includes(id), id)
})

test('state machine owned by an Agent: subject, states, transitions recovered; no structure created', () => {
  const json = lifecycle()
  assert.deepEqual(findings(json), [])
  const out = inspect(loadJson(json))
  assert.equal(out.relations.length, 0)
  const sm = out.stateMachines[0]
  assert.equal(sm.subject.name, 'SupportAgent')
  assert.equal(sm.subject.concept, 'agent')
  const r = sm.regions[0]
  const proc = r.states.find(s => s.name === 'Processing')
  assert.deepEqual(proc.entry, [{ name: 'loadContext', umlType: 'UMLOpaqueBehavior' }])
  assert.equal(proc.regions[0].states[0].name, 'Analysing', 'composite state recovered')
  assert.deepEqual(r.states.filter(s => s.kind).map(s => s.kind), ['initial', 'choice'])
  const label = x => `${x.source.name || x.source.umlType}->${x.target.name || x.target.umlType}`
  assert.deepEqual(r.transitions.map(x => `${label(x)}|${x.triggers.map(e => e.name).join(',')}|${x.guard || ''}|${x.effects.map(e => e.name).join(',')}`), [
    'UMLPseudostate->Idle|||',
    'Idle->Processing|requestReceived||',
    'Processing->UMLPseudostate|analysisDone||',
    'UMLPseudostate->WaitingForApproval||needsHumanApproval|',
    'Processing->Failed|fatalError||logError',
    'Failed->UMLFinalState|||'
  ])
  assert.deepEqual(r.transitions[1].triggers[0].operation, { name: 'getCustomer', owner: { name: 'CRMLookup', id: r.transitions[1].triggers[0].operation.owner.id, concept: 'tool', umlType: 'UMLInterface' } })
})

test('state machine owned by a package has no architectural subject', () => {
  const sm = inspect(loadJson(lifecycle({ ownedByPackage: true }))).stateMachines[0]
  assert.equal(sm.subject, null)
  assert.equal(sm.owner.umlType, 'UMLModel')
})

test('unresolved transition is an ERROR (SM-V001); named-only transition is a WARN (SM-V002)', () => {
  assert.deepEqual(findings(lifecycle({ dangling: true })), ['SM-V001:ERROR'])
  assert.deepEqual(findings(lifecycle({ namedOnly: true })), ['SM-V002:WARN'])
})

test('offline rule hierarchy mirrors StarUML: relationships are not UMLModelElement', () => {
  assert.equal(isA({ _type: 'UMLDependency', source: {}, target: {} }, 'UMLModelElement'), false)
  assert.equal(isA({ _type: 'UMLDependency', source: {}, target: {} }, 'UMLDirectedRelationship'), true)
  assert.equal(isA({ _type: 'UMLComponent' }, 'UMLModelElement'), true)
  for (const r of RULES) assert.ok(!(r.id.startsWith('KH-R') && r.appliesTo.length === 1 && r.appliesTo[0] === 'UMLModelElement'), `${r.id} must target relationships`)
})

test('real StarUML experiment: SupportAgent lifecycle recovered without structural side effect', () => {
  const file = path.join(REPO, 'examples/state-machines/support-agent-lifecycle.mdj')
  const out = inspect(loadJson(fs.readFileSync(file, 'utf8')))
  assert.equal(out.counts.errors, 0)
  assert.deepEqual(out.validation.map(v => v.rule), ['VR-V001'], 'historical evidence predates language versioning')
  assert.equal(out.counts.relations, 8, 'static relations unchanged')
  const agent = out.elements.find(e => e.concept === 'agent')
  const sm = out.stateMachines[0]
  assert.equal(sm.subject.id, agent.id, 'lifecycle of the existing SupportAgent (no duplicate)')
  const r = sm.regions[0]
  assert.deepEqual(r.states.filter(s => s.name).map(s => s.name).sort(), ['Failed', 'Idle', 'Processing', 'Rejected', 'Responding', 'WaitingForApproval'])
  assert.deepEqual(r.states.find(s => s.name === 'Processing').entry.map(b => b.name), ['loadContext'])
  const tr = r.transitions.map(x => `${x.source.name || x.source.umlType}->${x.target.name || x.target.umlType}|${x.triggers.map(e => e.name).join(',')}|${x.guard || ''}|${x.effects.map(e => e.name).join(',')}`).sort()
  assert.ok(tr.includes('Idle->Processing|requestReceived||'))
  assert.ok(tr.includes('UMLPseudostate->WaitingForApproval||needsHumanApproval|'))
  assert.ok(tr.includes('Processing->Failed|fatalError||logError'))
  assert.equal(tr.length, 10)
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
  const findAgent = x => Array.isArray(x) ? x.map(findAgent).find(Boolean) : (x && typeof x === 'object' ? (x._id === agent.id ? x : Object.values(x).map(findAgent).find(Boolean)) : null)
  assert.equal((findAgent(raw).attributes || []).length, 0, 'owning the state machine adds no attribute to the Agent')
})
