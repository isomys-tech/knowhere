// End-to-end alpha acceptance contract: examples/acceptance/knowhere-acceptance.mdj
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const defs = require('../lib/definitions')
const { loadJson } = require('../tools/mdj-loader')
const { inspect } = require('../tools/mdj-inspect')

const FILE = path.join(__dirname, '..', '..', 'examples', 'acceptance', 'knowhere-acceptance.mdj')
const load = () => inspect(loadJson(fs.readFileSync(FILE, 'utf8')))

test('acceptance model: one .mdj recovers version, static, interaction, workflow, state machine and deployment', () => {
  const out = load()

  // Language version (VR-001) and profile identity.
  assert.deepEqual(out.language, { name: 'Knowhere', version: defs.LEGACY_LANGUAGE_VERSION })
  assert.equal(out.profile.name, 'Knowhere')
  // The file was saved before «Template» existed: its embedded profile keeps
  // the stereotypes of that time, all present in the current profile with the
  // same ids; «Template» is added on demand (lib/profile.js missingProfileElements).
  const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'))
  const fileProfile = raw.ownedElements.find(e => e._type === 'UMLProfile' && e.name === 'Knowhere')
  const current = require('../tools/build-profile').build()
  const ids = p => p.ownedElements.filter(e => e._type === 'UMLStereotype').map(e => `${e.name}=${e._id}`)
  const missing = ids(current).filter(s => !ids(fileProfile).includes(s))
  assert.ok(ids(fileProfile).every(s => ids(current).includes(s)), 'no stereotype changed identity')
  assert.deepEqual(missing.map(s => s.split('=')[0]), ['Template'])
  assert.equal(out.profile.stereotypes, defs.CONCEPTS.length + defs.RELATIONS.length - missing.length)

  // Clean validation: no ERROR, no WARN.
  assert.deepEqual(out.validation, [])

  // Static architecture.
  const el = name => out.elements.find(e => e.name === name)
  for (const [name, concept] of [['Customer', 'human'], ['Approver', 'human'], ['SupportAgent', 'agent'], ['ReasoningModel', 'model'],
    ['CRMLookup', 'tool'], ['CRMGateway', 'mcp-server'], ['ConversationMemory', 'memory'], ['ProductDocs', 'knowledge-base'],
    ['SupportStore', 'data-store'], ['PIIFilter', 'guardrail'], ['NoExternalPII', 'policy'], ['Production', 'environment'],
    ['AgentRuntime', 'runtime'], ['IntegrationRuntime', 'runtime']]) {
    assert.equal(el(name) && el(name).concept, concept, name)
  }
  assert.deepEqual(el('ReasoningModel').properties.capabilities, ['text', 'reasoning', 'tool-calling'])
  assert.deepEqual(el('NoExternalPII').scope.elements.map(e => e.name), ['SupportAgent'])
  // Exactly the static relations: behaviour and deployment add none.
  assert.deepEqual(out.relations.map(r => `${r.source.name} ${r.kind} ${r.target.name}`).sort(), [
    'CRMGateway provides-tool CRMLookup', 'ConversationMemory uses SupportStore', 'PIIFilter enforces NoExternalPII',
    'ProductDocs uses SupportStore', 'SupportAgent requires-tool CRMLookup', 'SupportAgent uses ConversationMemory',
    'SupportAgent uses ProductDocs', 'SupportAgent uses ReasoningModel'])

  // Identity of SupportAgent preserved across every view.
  const agentId = el('SupportAgent').id
  const it = out.interactions[0]
  assert.equal(it.owner.umlType, 'UMLCollaboration')
  assert.ok(it.participants.some(p => p.element && p.element.id === agentId), 'interaction participant')
  assert.deepEqual(it.messages.map(m => `${m.from.name}->${m.to.name}:${m.signature ? m.signature.name : m.name}:${m.sort}`), [
    'Customer->SupportAgent:askQuestion:synchCall', 'SupportAgent->CRMLookup:getCustomer:synchCall',
    'SupportAgent->ReasoningModel:reason:synchCall', 'SupportAgent->Customer:answer:reply'])
  const wf = out.workflows[0]
  assert.equal(wf.partitions.find(p => p.name === 'SupportAgent').represents.id, agentId, 'workflow responsibility')
  assert.equal(wf.nodes.find(n => n.name === 'Request human approval').responsible.id, el('Approver').id)
  assert.equal(wf.nodes.find(n => n.name === 'Lookup CRM').target.owner.id, el('CRMLookup').id, 'Tool invocation')
  assert.deepEqual(wf.edges.filter(e => e.guard).map(e => e.guard).sort(), ['approve', 'no', 'reject', 'yes'])
  const sm = out.stateMachines[0]
  assert.equal(sm.subject.id, agentId, 'lifecycle subject')
  const tr = sm.regions[0].transitions
  assert.ok(tr.some(t => t.triggers.some(e => e.name === 'requestReceived')))
  assert.ok(tr.some(t => t.guard === 'needsHumanApproval'))
  assert.ok(tr.some(t => t.effects.some(e => e.name === 'logError')))
  assert.deepEqual(out.deployments.map(d => `${d.level}:${d.element.name}@${d.runtime.name}/${d.environment.name}`).sort(), [
    'type:CRMGateway@IntegrationRuntime/Production', 'type:PIIFilter@AgentRuntime/Production', 'type:SupportAgent@AgentRuntime/Production'])
  assert.equal(out.deployments.find(d => d.element.name === 'SupportAgent').element.id, agentId, 'deployment')
})

test('language version and VR rules are defined in /specs (00-specification-generale §14)', () => {
  const { RULES } = require('../lib/rules')
  const spec = fs.readFileSync(path.join(__dirname, '..', '..', 'specs', '00-specification-generale-v0.3.md'), 'utf8')
  assert.ok(spec.includes(defs.LANGUAGE_VERSION), 'language version declared in the spec')
  for (const id of ['VR-001', 'VR-002', 'VR-003']) assert.ok(spec.includes(id), id)
  const vr = RULES.filter(r => r.id.startsWith('VR-')).map(r => r.id)
  assert.deepEqual(vr, ['VR-V001', 'VR-V002'])
  for (const id of vr) assert.ok(spec.includes(id), id)
  const profile = require('../profiles/knowhere-profile.json')
  assert.deepEqual(profile.tags.map(t => [t.name, t.kind, t.value]), [[defs.LANGUAGE_VERSION_TAG, 'string', defs.LANGUAGE_VERSION]])
})

test('acceptance model inspection is deterministic and matches the checked-in output', () => {
  const a = load()
  assert.deepEqual(load(), a)
  const expected = JSON.parse(fs.readFileSync(path.join(path.dirname(FILE), 'inspect-output.json'), 'utf8'))
  assert.deepEqual(a, expected, 'regenerate with: node tools/mdj-inspect.js ../examples/acceptance/knowhere-acceptance.mdj > ../examples/acceptance/inspect-output.json')
})
