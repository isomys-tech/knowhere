// Deployment — specs/40-deploiement/deployment.md (Guardian decision SB-1)
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const { RULES, validate } = require('../lib/rules')
const { loadJson } = require('../tools/mdj-loader')
const { inspect } = require('../tools/mdj-inspect')
const { makeModel } = require('./fixture')

const REPO = path.join(__dirname, '..', '..')
const findings = json => validate(loadJson(json).elements).map(r => `${r.ruleId}:${r.severity}`).sort()

// Production { AgentRuntime, IntegrationRuntime }; deployments as requested.
function deployment (deps, opts = {}) {
  const m = makeModel()
  const prod = m.element('environment', 'Production', { kind: 'production' })
  const agentRt = m.element('runtime', 'AgentRuntime', {}, { owner: prod })
  const integRt = m.element('runtime', 'IntegrationRuntime', {}, { owner: prod })
  const agent = m.element('agent', 'SupportAgent', { mission: 'Answer support requests.' })
  const guard = m.element('guardrail', 'PIIFilter', { controlObjective: 'Block personal data.' })
  const mcp = m.element('mcp-server', 'CRMGateway')
  const plainNode = { _type: 'UMLNode', _id: 'DPX-NODE', _parent: { $ref: m.model._id }, name: 'PlainNode' }
  const artifact = { _type: 'UMLArtifact', _id: 'DPX-ART', _parent: { $ref: m.model._id }, name: 'bundle.zip', ownedElements: [] }
  m.model.ownedElements.push(plainNode, artifact)
  const named = { agent, guard, mcp, agentRt, integRt, prod, plainNode, artifact }
  let n = 0
  const inst = (type, name, classifier) => {
    const i = { _type: type, _id: 'DPX-I' + (++n), _parent: { $ref: m.model._id }, name, ownedElements: [], ...(classifier ? { classifier: { $ref: named[classifier]._id } } : {}) }
    m.model.ownedElements.push(i)
    return i
  }
  for (const [s, t] of deps) {
    const src = typeof s === 'string' ? named[s] : inst(...s)
    const tgt = typeof t === 'string' ? named[t] : inst(...t)
    ;(src.ownedElements = src.ownedElements || []).push({ _type: 'UMLDeployment', _id: 'DPX-D' + (++n), _parent: { $ref: src._id }, source: { $ref: src._id }, target: { $ref: tgt._id } })
  }
  if (opts.dangling) agent.ownedElements.push({ _type: 'UMLDeployment', _id: 'DPX-DANGLING', _parent: { $ref: agent._id }, source: { $ref: agent._id }, target: { $ref: 'DOES-NOT-EXIST' } })
  return JSON.stringify(m.json())
}

test('deployment spec identifiers are present in /specs', () => {
  const spec = fs.readFileSync(path.join(REPO, 'specs/40-deploiement/deployment.md'), 'utf8')
  for (const id of ['DP-001', 'DP-002', 'DP-003', 'DP-004', 'DP-005', 'SB-1']) assert.ok(spec.includes(id), id)
  const ids = RULES.filter(r => r.id.startsWith('DP-')).map(r => r.id).sort()
  assert.deepEqual(ids, ['DP-V001', 'DP-V002', 'DP-V003', 'DP-V004'])
  for (const id of ids) assert.ok(spec.includes(id), id)
})

test('type-level placement: several elements, one element on several runtimes, environment recovered, no structure', () => {
  const json = deployment([['agent', 'agentRt'], ['guard', 'agentRt'], ['mcp', 'integRt'], ['agent', 'integRt']])
  assert.deepEqual(findings(json), [])
  const out = inspect(loadJson(json))
  assert.equal(out.relations.length, 0, 'deployment is not a structural relation')
  assert.deepEqual(out.deployments.map(d => `${d.level}:${d.element.name}@${d.runtime.name}/${d.environment.name}`).sort(), [
    'type:CRMGateway@IntegrationRuntime/Production',
    'type:PIIFilter@AgentRuntime/Production',
    'type:SupportAgent@AgentRuntime/Production',
    'type:SupportAgent@IntegrationRuntime/Production'
  ])
  const agentIds = new Set(out.deployments.filter(d => d.element.name === 'SupportAgent').map(d => d.element.id))
  assert.equal(agentIds.size, 1, 'the same existing element, not a copy')
  assert.deepEqual(out.elements.filter(e => e.concept === 'runtime').map(e => `${e.name}/${e.environment.name}`).sort(), ['AgentRuntime/Production', 'IntegrationRuntime/Production'])
})

test('occurrence-level placement keeps its level and classifier references', () => {
  const json = deployment([[['UMLComponentInstance', 'supportAgent1', 'agent'], ['UMLNodeInstance', 'agentRuntime1', 'agentRt']]])
  assert.deepEqual(findings(json), [])
  const d = inspect(loadJson(json)).deployments[0]
  assert.equal(d.level, 'instance')
  assert.equal(d.element.name, 'SupportAgent')
  assert.equal(d.runtime.name, 'AgentRuntime')
  assert.deepEqual([d.instance.name, d.nodeInstance.name], ['supportAgent1', 'agentRuntime1'])
})

test('validation protects the mapping (DP-V001..DP-V004); plain UML deployments are left alone', () => {
  assert.deepEqual(findings(deployment([['agent', 'plainNode']])), ['DP-V001:ERROR'])
  assert.deepEqual(findings(deployment([['agent', 'prod']])), ['DP-V002:ERROR'])
  assert.deepEqual(findings(deployment([[['UMLComponentInstance', 'x', null], ['UMLNodeInstance', 'y', 'agentRt']]])), ['DP-V004:ERROR'])
  assert.deepEqual(findings(deployment([[['UMLComponentInstance', 'x', 'agent'], ['UMLNodeInstance', 'y', 'plainNode']]])), ['DP-V004:ERROR'])
  // Plain UML: artifact on a plain node, or on a Runtime — UML meaning kept, no error.
  assert.deepEqual(findings(deployment([['artifact', 'plainNode'], ['artifact', 'agentRt']])), [])
  assert.deepEqual(inspect(loadJson(deployment([['artifact', 'agentRt']]))).deployments.map(d => d.level), ['uml'])
  // A dangling end is also a reference to a missing element (KH-V001).
  assert.deepEqual(findings(deployment([], { dangling: true })).sort(), ['DP-V003:ERROR', 'KH-V001:ERROR'])
})

test('reference example (StarUML): Production / AgentRuntime / IntegrationRuntime recovered from ownership and deployments', () => {
  const out = inspect(loadJson(fs.readFileSync(path.join(REPO, 'examples/deployment/support-deployment.mdj'), 'utf8')))
  assert.equal(out.counts.errors, 0)
  assert.deepEqual(out.validation.map(v => v.rule), ['VR-V001'], 'historical evidence predates language versioning')
  assert.equal(out.counts.relations, 8, 'deployment adds no structural relation')
  assert.deepEqual(out.deployments.map(d => `${d.level}:${d.element.name}@${d.runtime.name}/${d.environment.name}`).sort(), [
    'type:CRMGateway@IntegrationRuntime/Production',
    'type:PIIFilter@AgentRuntime/Production',
    'type:SupportAgent@AgentRuntime/Production'
  ])
  const prod = out.elements.find(e => e.concept === 'environment')
  assert.deepEqual(prod.properties, { kind: 'production' })
  assert.ok(out.elements.filter(e => e.concept === 'runtime').every(e => e.owner.id === prod.id), 'Runtimes drawn inside the Environment are owned by it')
})

test('real StarUML experiment: both levels recovered; artifact deployment kept as plain UML', () => {
  const out = inspect(loadJson(fs.readFileSync(path.join(REPO, 'examples/deployment/deployment-options.mdj'), 'utf8')))
  assert.equal(out.counts.errors, 0)
  assert.equal(out.counts.relations, 8, 'deployments do not add structural relations')
  assert.deepEqual(out.deployments.map(d => `${d.level}:${d.element.name}@${d.runtime.name}`).sort(), [
    'instance:SupportAgent@AgentRuntime',
    'type:SupportAgent@AgentRuntime',
    'uml:support-agent.pkg@IntegrationRuntime'
  ])
  const agent = out.elements.find(e => e.concept === 'agent')
  assert.ok(out.deployments.filter(d => d.element.name === 'SupportAgent').every(d => d.element.id === agent.id))
})
