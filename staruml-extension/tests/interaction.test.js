// Interactions — specs/45-mappings-uml/interaction.md (Guardian decision D-SEQ-1)
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const { RULES, validate } = require('../lib/rules')
const { loadJson } = require('../tools/mdj-loader')
const { inspect } = require('../tools/mdj-inspect')
const { makeModel } = require('./fixture')

const REPO = path.join(__dirname, '..', '..')
const findings = m => validate(loadJson(m.json()).elements).map(r => `${r.ruleId}:${r.severity}`).sort()

function scenario (opts = {}) {
  const m = makeModel()
  const customer = m.element('human', 'Customer')
  const agent = m.element('agent', 'SupportAgent', { mission: 'Answer support requests.' })
  const tool = m.element('tool', 'CRMLookup', { capability: 'Look up CRM records.' })
  const model = m.element('model', 'ReasoningModel')
  tool.operations = [{ _type: 'UMLOperation', _id: 'OP1', _parent: { $ref: tool._id }, name: 'getCustomer' }]
  const owner = opts.ownedByAgent ? agent : null
  m.interaction(owner, { c: customer, a: agent, t: tool, mo: model, ...(opts.untyped ? { x: null } : {}) }, [
    ['c', 'a', 'askQuestion'],
    ['a', 't', 'Message1', { signature: { $ref: 'OP1' } }],
    ['a', 'mo', 'reason'],
    ['a', 'c', 'answer', { messageSort: 'reply' }]
  ])
  return m
}

test('interaction spec identifiers are present in /specs', () => {
  const spec = fs.readFileSync(path.join(REPO, 'specs/45-mappings-uml/interaction.md'), 'utf8')
  for (const id of ['IN-001', 'IN-002', 'IN-003', 'IN-004', 'IN-005']) assert.ok(spec.includes(id), id)
  const ruleIds = RULES.filter(r => r.id.startsWith('IN-')).map(r => r.id)
  assert.deepEqual(ruleIds, ['IN-V001', 'IN-V002', 'IN-V003'])
  for (const id of ruleIds) assert.ok(spec.includes(id), id)
})

test('Collaboration-owned linear scenario is valid and creates no structural relation', () => {
  assert.deepEqual(findings(scenario()), [])
  const out = inspect(loadJson(scenario().json()))
  assert.equal(out.relations.length, 0, 'messages are not structural relations')
  assert.equal(out.interactions.length, 1)
  const it = out.interactions[0]
  assert.equal(it.owner.umlType, 'UMLCollaboration')
  assert.deepEqual(it.participants.map(p => p.element.concept), ['human', 'agent', 'tool', 'model'])
  assert.deepEqual(it.messages.map(x => `${x.index} ${x.from.name}->${x.to.name} ${x.name} ${x.sort}`), [
    '0 Customer->SupportAgent askQuestion synchCall',
    '1 SupportAgent->CRMLookup Message1 synchCall',
    '2 SupportAgent->ReasoningModel reason synchCall',
    '3 SupportAgent->Customer answer reply'
  ])
  assert.equal(it.messages[1].signature.name, 'getCustomer')
  assert.equal(it.messages[1].signature.owner.concept, 'tool')
})

test('Interaction owned by a Knowhere element is an ERROR (IN-V001, IN-V002)', () => {
  assert.deepEqual(findings(scenario({ ownedByAgent: true })),
    ['IN-V001:ERROR', 'IN-V002:ERROR', 'IN-V002:ERROR', 'IN-V002:ERROR', 'IN-V002:ERROR'])
})

test('Lifeline without a typed role is a WARN (IN-V003)', () => {
  assert.deepEqual(findings(scenario({ untyped: true })), ['IN-V003:WARN'])
})

test('real StarUML experiments: scenario recovered, ownership leak detected', () => {
  const dir = path.join(REPO, 'examples', 'interactions')
  const ok = inspect(loadJson(fs.readFileSync(path.join(dir, 'support-scenario.mdj'), 'utf8')))
  assert.equal(ok.counts.errors, 0)
  assert.equal(ok.counts.relations, 8, 'static relations unchanged by the scenario')
  assert.deepEqual(ok.interactions[0].messages.map(x => `${x.from.name}->${x.to.name}:${x.signature ? x.signature.name : x.name}:${x.sort}`), [
    'Customer->SupportAgent:askQuestion:synchCall',
    'SupportAgent->CRMLookup:getCustomer:synchCall',
    'SupportAgent->ReasoningModel:reason:synchCall',
    'SupportAgent->Customer:answer:reply'
  ])
  const leak = inspect(loadJson(fs.readFileSync(path.join(dir, 'ownership-leak-experiment.mdj'), 'utf8')))
  assert.deepEqual(leak.validation.filter(f => f.severity === 'ERROR').map(f => `${f.rule}:${f.element}`).sort(),
    ['IN-V001:Interaction1', 'IN-V002:Lifeline1'])
})
