const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const defs = require('../lib/definitions')
const caps = require('../lib/capabilities')
const { RULES, validate } = require('../lib/rules')
const { loadJson } = require('../tools/mdj-loader')
const { inspect } = require('../tools/mdj-inspect')
const profileTool = require('../tools/build-profile')
const toolboxTool = require('../tools/build-toolbox')
const { makeModel, acceptance } = require('./fixture')

const REPO = path.join(__dirname, '..', '..')
const readSpec = rel => fs.readFileSync(path.join(REPO, rel), 'utf8')

// ---------------------------------------------------------------------------
test('registry stays in sync with /specs', () => {
  assert.equal(defs.CONCEPTS.length, 17)
  for (const c of defs.CONCEPTS) {
    const spec = readSpec(c.spec)
    assert.ok(spec.includes(`\`${c.id}\``), `${c.spec}: identifier ${c.id}`)
    assert.ok(spec.includes(`«${c.stereotype}»`), `${c.spec}: stereotype «${c.stereotype}»`)
    assert.ok(spec.includes(`UML::${c.metaclass.replace(/^UML/, '')}`), `${c.spec}: metaclass ${c.metaclass}`)
    for (const id of Object.values(c.rules)) assert.ok(readSpec(id.startsWith('CO-') ? 'specs/65-contraintes/constraints.md' : c.spec).includes(id), `rule ${id}`)
    for (const p of c.properties) {
      const pspec = readSpec(p.spec || c.spec)
      assert.ok(pspec.includes(p.name), `${c.id}.${p.name} in ${p.spec || c.spec}`)
      for (const v of p.values || []) assert.ok(pspec.includes(v), `${c.id}.${p.name} value ${v}`)
      if (p.rule && !p.rule.startsWith('CO-')) assert.ok(pspec.includes(p.rule), `rule ${p.rule}`)
    }
  }
  const rel = readSpec('specs/60-relations/relations.md')
  for (const r of defs.RELATIONS) {
    assert.ok(rel.includes(`UML::Dependency + «${r.stereotype}»`), `relation «${r.stereotype}»`)
    assert.ok(rel.includes(r.decision), r.decision)
  }
})

test('generated profile and toolbox are up to date', () => {
  assert.equal(fs.readFileSync(profileTool.OUT, 'utf8'), profileTool.render())
  assert.equal(fs.readFileSync(toolboxTool.OUT, 'utf8'), toolboxTool.render())
  const ids = toolboxTool.build().flatMap(g => g.items).filter(i => i['command-arg'].knowhere).map(i => i['command-arg'].knowhere).sort()
  assert.deepEqual(ids, defs.CONCEPTS.map(c => c.id).sort(), 'every concept has exactly one toolbox entry')
})

test('profile has one stereotype per concept and relation, with extension to its metaclass', () => {
  const p = profileTool.build()
  const byId = new Map(p.ownedElements.map(e => [e._id, e]))
  const sts = p.ownedElements.filter(e => e._type === 'UMLStereotype')
  assert.equal(sts.length, defs.CONCEPTS.length + defs.RELATIONS.length)
  for (const s of sts) {
    const ext = s.ownedElements[0]
    assert.equal(ext._type, 'UMLExtension')
    assert.equal(ext.source.$ref, s._id)
    assert.equal(byId.get(ext.target.$ref)._type, 'UMLMetaClass')
  }
  assert.equal(profileTool.id('profile'), profileTool.id('profile'), 'deterministic ids')
})

// ---------------------------------------------------------------------------
test('capabilities canonical encoding (SB-6)', () => {
  const vocab = defs.conceptById('model').properties.find(p => p.name === 'capabilities').values
  assert.equal(caps.serialize(['tool-calling', 'text', 'reasoning', 'text'], vocab), 'text,reasoning,tool-calling')
  assert.deepEqual(caps.parse('text,reasoning', vocab), { values: ['text', 'reasoning'], unknown: [], canonical: true })
  assert.equal(caps.parse('', vocab).canonical, true)
  assert.equal(caps.parse('reasoning,text', vocab).canonical, false, 'order')
  assert.equal(caps.parse('text, reasoning', vocab).canonical, false, 'whitespace')
  assert.equal(caps.parse('text,text', vocab).canonical, false, 'duplicate')
  assert.deepEqual(caps.parse('text,telepathy', vocab).unknown, ['telepathy'])
})

// ---------------------------------------------------------------------------
const errorsOf = m => validate(loadJson(m.json()).elements).filter(r => r.severity === 'ERROR').map(r => `${r.ruleId}:${r.elem.name}`).sort()

test('acceptance architecture is valid', () => {
  assert.deepEqual(validate(loadJson(acceptance().json()).elements).map(r => r.ruleId), [])
})

test('rules detect invalid models', () => {
  const m = makeModel()
  m.element('agent', 'NoMission', { creativity: 'extreme' })
  m.element('agent', 'ClassAgent', { mission: 'x' }, { umlType: 'UMLClass' })
  m.element('model', 'BadCaps', { capabilities: 'reasoning,text' })
  m.element('tool', 'NoCapability')
  m.element('knowledge-base', 'KB')
  const g = m.element('guardrail', 'G', { controlObjective: 'x' })
  const p = m.element('policy', 'EmptyPolicy', {}, { owner: m.model })
  m.relation('UMLDependency', p, g, 'enforces')
  const errors = errorsOf(m)
  for (const expected of ['AG-V003:NoMission', 'AG-V005:NoMission', 'AG-V001:ClassAgent', 'MO-V004:BadCaps', 'TO-V003:NoCapability',
    'KB-V003:KB', 'PO-V002:EmptyPolicy', 'CO-V001:EmptyPolicy', 'KH-R002:undefined']) {
    assert.ok(errors.includes(expected), `missing ${expected} in ${errors}`)
  }
})

test('Policy scope rule follows SB-2', () => {
  const m = makeModel()
  const a = m.element('agent', 'A', { mission: 'x' })
  m.element('policy', 'Scoped', { specification: 'X MUST NOT Y.' }, { owner: a, constrained: [a] })
  m.element('policy', 'OwnerFallback', { specification: 'X MUST NOT Y.' }, { owner: a })
  m.element('policy', 'RootOwned', { specification: 'X MUST NOT Y.' }, { owner: m.project })
  assert.deepEqual(errorsOf(m), ['CO-V004:RootOwned'])
})

test('legacy plain-text stereotype is reported', () => {
  const m = makeModel()
  m.model.ownedElements.push({ _type: 'UMLClass', _id: 'LEG', _parent: { $ref: m.model._id }, name: 'OldAgent', stereotype: 'Agent' })
  const res = validate(loadJson(m.json()).elements).map(r => r.ruleId)
  assert.deepEqual(res, ['KH-L001'])
})

test('every rule has id, severity, message and check', () => {
  for (const r of RULES) {
    assert.ok(r.id && ['ERROR', 'WARN'].includes(r.severity) && r.message && typeof r.check === 'function', JSON.stringify(r.id))
  }
})

// ---------------------------------------------------------------------------
test('mdj-inspect recovers the acceptance semantics deterministically', () => {
  const out = inspect(loadJson(acceptance().json()))
  assert.equal(out.profile.name, 'Knowhere')
  assert.equal(out.profile.stereotypes, defs.CONCEPTS.length + defs.RELATIONS.length)
  assert.equal(out.counts.errors, 0)
  const el = name => out.elements.find(e => e.name === name)
  assert.deepEqual(el('ReasoningModel').properties, { capabilities: ['text', 'reasoning', 'tool-calling'] })
  assert.equal(el('SupportAgent').umlType, 'UMLComponent')
  assert.equal(el('CRMLookup').umlType, 'UMLInterface')
  assert.equal(el('Customer').umlType, 'UMLActor')
  assert.deepEqual(el('NoExternalPII').scope, { source: 'constrainedElements', elements: [{ name: 'SupportAgent', id: el('SupportAgent').id, concept: 'agent', umlType: 'UMLComponent' }] })
  const rels = out.relations.map(r => `${r.source.name} ${r.kind} ${r.target.name}`).sort()
  assert.deepEqual(rels, [
    'CRMGateway provides-tool CRMLookup',
    'ConversationMemory uses SupportStore',
    'PIIFilter enforces NoExternalPII',
    'ProductDocs uses SupportStore',
    'SupportAgent requires-tool CRMLookup',
    'SupportAgent uses ConversationMemory',
    'SupportAgent uses ProductDocs',
    'SupportAgent uses ReasoningModel'
  ])
  assert.deepEqual(inspect(loadJson(acceptance().json())), out, 'same input, same output')
})
