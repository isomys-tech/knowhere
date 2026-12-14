// «Template» (specs/30-artifacts/template.md) and Action.outputTemplate
// (specs/45-mappings-uml/workflow.md §5.1, WF-009, WF-V013).
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const defs = require('../lib/definitions')
const mu = require('../lib/model-utils')
const { RULES, validate } = require('../lib/rules')
const { missingProfileElements } = require('../lib/profile')
const { loadJson } = require('../tools/mdj-loader')
const { inspect } = require('../tools/mdj-inspect')
const { build: buildProfile } = require('../tools/build-profile')
const { makeModel } = require('./fixture')

const REPO = path.join(__dirname, '..', '..')

const DOC = [
  '## Template',
  '# Expression initiale — {{missionName}}',
  'Objectif : {{objective}}',
  'Contraintes : {{constraints}}',
  '',
  '## Placeholders',
  '- {{missionName}} (obligatoire) : nom court de la mission',
  '- {{objective}} (obligatoire) : résultat attendu, 1 à 3 phrases',
  '- {{constraints}} (facultatif) : contraintes connues'
].join('\n')

// Model: «Template» TemplateExpressionInitialeMission + Activity with the
// Action "Définir la mission". opts.tags: the Action's outputTemplate Tags
// (default: one reference to the template); opts.doc: template documentation.
function model (opts = {}) {
  const m = makeModel()
  const tpl = m.element('template', 'TemplateExpressionInitialeMission', { documentation: opts.doc === undefined ? DOC : opts.doc })
  const prompt = m.element('prompt', 'MissionPrompt', { intent: 'Guide the mission definition.' })
  const agent = m.element('agent', 'MissionAgent', { mission: 'Define missions.' })
  const act = { _type: 'UMLActivity', _id: 'ACT', _parent: { $ref: m.model._id }, name: 'MissionDeveloppement', nodes: [], edges: [], groups: [] }
  m.model.ownedElements.push(act)
  const action = { _type: opts.actionType || 'UMLAction', _id: 'A1', _parent: { $ref: 'ACT' }, name: 'Définir la mission', tags: [] }
  act.nodes.push(action)
  const targets = { template: tpl, prompt, agent, missing: { _id: 'MISSING' } }
  const tags = opts.tags || [{ kind: 'reference', to: 'template' }]
  tags.forEach((t, i) => {
    const tag = { _type: 'Tag', _id: 'OT' + i, _parent: { $ref: 'A1' }, name: defs.OUTPUT_TEMPLATE_TAG, kind: t.kind }
    if (t.kind === 'reference' && t.to) tag.reference = { $ref: targets[t.to]._id }
    if (t.value !== undefined) tag.value = t.value
    action.tags.push(tag)
  })
  if (opts.extraOwner) (opts.extraOwner === 'agent' ? agent : tpl).tags.push({ _type: 'Tag', _id: 'X1', _parent: { $ref: agent._id }, name: defs.OUTPUT_TEMPLATE_TAG, kind: 'reference', reference: { $ref: tpl._id } })
  return { json: JSON.stringify(m.json()), tpl }
}

const findings = json => validate(loadJson(json).elements)
  .filter(r => /^(TE-|WF-V013)/.test(r.ruleId)).map(r => `${r.ruleId}:${r.severity}:${r.elem.name || r.elem._id}`).sort()

test('specs define the Template concept, its rules and the outputTemplate decision', () => {
  const tspec = fs.readFileSync(path.join(REPO, 'specs/30-artifacts/template.md'), 'utf8')
  for (const id of ['TE-001', 'TE-002', 'TE-003', 'TE-V001', 'TE-V002', 'TE-V003', 'TE-V004', '## Template', '## Placeholders']) assert.ok(tspec.includes(id), id)
  const wspec = fs.readFileSync(path.join(REPO, 'specs/45-mappings-uml/workflow.md'), 'utf8')
  for (const id of ['WF-009', 'WF-V013', 'outputTemplate']) assert.ok(wspec.includes(id), id)
  assert.ok(RULES.some(r => r.id === 'TE-V004') && RULES.some(r => r.id === 'WF-V013'))
  assert.deepEqual(defs.TEMPLATE_SECTIONS, ['## Template', '## Placeholders'])
})

test('(1) creation: a conforming «Template» raises no finding', () => {
  const { json } = model({ tags: [] })
  assert.deepEqual(findings(json), [])
  const el = inspect(loadJson(json)).elements.find(e => e.name === 'TemplateExpressionInitialeMission')
  assert.equal(el.concept, 'template')
  assert.equal(el.umlType, 'UMLArtifact')
})

test('(2) link: "Définir la mission" -> TemplateExpressionInitialeMission is valid', () => {
  const { json } = model()
  assert.deepEqual(findings(json), [])
  const loaded = loadJson(json)
  assert.equal(mu.outputTemplateOf(loaded.byId.get('A1')).name, 'TemplateExpressionInitialeMission')
})

test('(3) save / reopen: the reference survives serialization as a real $ref, never a name', () => {
  const { json, tpl } = model()
  const reopened = JSON.parse(JSON.stringify(JSON.parse(json))) // write then read the .mdj again
  const tag = JSON.stringify(reopened).match(/"name":"outputTemplate","kind":"reference","reference":\{"\$ref":"([^"]+)"\}/)
  assert.ok(tag, 'Tag encoded as a reference')
  assert.equal(tag[1], tpl._id)
  const again = loadJson(JSON.stringify(reopened))
  assert.equal(mu.outputTemplateOf(again.byId.get('A1')), again.byId.get(tpl._id))
})

test('(4) tools read the reference: mdj-inspect exposes it on the Action node only when valid', () => {
  const out = inspect(loadJson(model().json))
  const node = out.workflows[0].nodes.find(n => n.name === 'Définir la mission')
  assert.deepEqual(node.outputTemplate, { name: 'TemplateExpressionInitialeMission', id: node.outputTemplate.id, concept: 'template', umlType: 'UMLArtifact' })
  const without = inspect(loadJson(model({ tags: [] }).json)).workflows[0].nodes.find(n => n.name === 'Définir la mission')
  assert.equal('outputTemplate' in without, false, 'absent = free deliverable format')
  const broken = inspect(loadJson(model({ tags: [{ kind: 'reference', to: 'missing' }] }).json))
  assert.equal('outputTemplate' in broken.workflows[0].nodes[0], false)
  assert.ok(broken.validation.some(v => v.rule === 'WF-V013' && v.severity === 'ERROR' && v.activity === 'MissionDeveloppement' && v.id === 'A1'))
})

test('(5) invalid outputTemplate references are reported (WF-V013)', () => {
  const err = ['WF-V013:ERROR:Définir la mission']
  assert.deepEqual(findings(model({ tags: [{ kind: 'reference', to: 'missing' }] }).json), err, 'dangling reference')
  assert.deepEqual(findings(model({ tags: [{ kind: 'reference', to: 'prompt' }] }).json), err, 'a «Prompt» is not a «Template»')
  assert.deepEqual(findings(model({ tags: [{ kind: 'reference', to: 'agent' }] }).json), err, 'an «Agent» is not a «Template»')
  assert.deepEqual(findings(model({ tags: [{ kind: 'string', value: 'TemplateExpressionInitialeMission' }] }).json), err, 'a name is never resolved')
  assert.deepEqual(findings(model({ tags: [{ kind: 'reference', to: 'template' }, { kind: 'reference', to: 'template' }] }).json), err, 'cardinality 0..1')
  const detail = validate(loadJson(model({ tags: [{ kind: 'reference', to: 'prompt' }] }).json).elements).find(r => r.ruleId === 'WF-V013').detail
  assert.match(detail, /"MissionPrompt" \(«Prompt» UMLArtifact\), not a «Template»/)
  // Absent or empty: valid (freedom by omission).
  assert.deepEqual(findings(model({ tags: [] }).json), [], 'no template')
  assert.deepEqual(findings(model({ tags: [{ kind: 'reference' }] }).json), [], 'reference Tag without target')
  assert.deepEqual(findings(model({ tags: [{ kind: 'string', value: '' }] }).json), [], 'empty string Tag')
  // Structured nodes are Actions too.
  assert.deepEqual(findings(model({ actionType: 'UMLStructuredActivityNode' }).json), [])
  // On an element that is not an Action: ignored, WARN.
  assert.deepEqual(findings(model({ tags: [], extraOwner: 'agent' }).json), ['WF-V013:WARN:MissionAgent'])
})

test('(6) Template content: empty documentation is an ERROR, missing or misordered sections a WARN', () => {
  assert.deepEqual(findings(model({ tags: [], doc: '' }).json), ['TE-V003:ERROR:TemplateExpressionInitialeMission'])
  assert.deepEqual(findings(model({ tags: [], doc: '# Expression\n{{x}}' }).json), ['TE-V004:WARN:TemplateExpressionInitialeMission'])
  assert.deepEqual(findings(model({ tags: [], doc: '## Placeholders\n- {{x}}\n\n## Template\n{{x}}' }).json), ['TE-V004:WARN:TemplateExpressionInitialeMission'])
  assert.deepEqual(findings(model({ tags: [], doc: '## Template\n\n## Placeholders\n- {{x}}' }).json), ['TE-V004:WARN:TemplateExpressionInitialeMission'])
  assert.deepEqual(mu.templateSections(DOC).problems, [])
  assert.match(mu.templateSections(DOC).template, /^# Expression initiale — \{\{missionName\}\}/)
  assert.deepEqual(mu.templateSections('## Template\nx\n## Template\n## Placeholders').problems, ['"## Template" appears 2 times'])
  assert.deepEqual(mu.templateSections('## Template\r\nx\r\n## Placeholders\r\n- y').problems, [], 'CRLF line endings')
  // «Template» on the wrong metaclass, and without a name.
  const m = makeModel()
  m.element('template', 'ClassTemplate', { documentation: DOC }, { umlType: 'UMLClass' })
  m.element('template', '', { documentation: DOC })
  const res = validate(loadJson(m.json()).elements).map(r => `${r.ruleId}:${r.severity}`).sort()
  assert.ok(res.includes('TE-V001:ERROR') && res.includes('TE-V002:ERROR'), res.join(' '))
})

test('profile upgrade of an older project imports only the missing stereotype, never a duplicate', () => {
  const full = buildProfile()
  // Profile of a project created before «Template».
  const old = { ...full, ownedElements: full.ownedElements.filter(e => e.name !== 'Template') }
  const plan = missingProfileElements(old, full, 'Template')
  assert.deepEqual(plan.map(e => `${e._type}:${e.name}`), ['UMLStereotype:Template'], 'UMLArtifact metaclass already present: reused')
  const st = plan[0]
  assert.equal(st._id, full.ownedElements.find(e => e.name === 'Template')._id, 'deterministic id kept')
  assert.equal(st._parent.$ref, old._id)
  const artifact = old.ownedElements.find(e => e._type === 'UMLMetaClass' && e.name === 'UMLArtifact')
  assert.equal(st.ownedElements[0].target.$ref, artifact._id)
  // Applying the plan, then planning again: nothing more to import.
  const upgraded = { ...old, ownedElements: [...old.ownedElements, ...plan] }
  assert.deepEqual(missingProfileElements(upgraded, full, 'Template'), [])
  assert.deepEqual(missingProfileElements(full, full, 'Template'), [], 'complete profile')
  // Present under another id but the same name: reused, not duplicated.
  const renamedIds = { ...full, ownedElements: full.ownedElements.map(e => e.name === 'Template' ? { ...e, _id: 'OTHER' } : e) }
  assert.deepEqual(missingProfileElements(renamedIds, full, 'Template'), [])
  // Metaclass present under another id: the extension targets the existing one.
  const otherMc = { ...old, ownedElements: old.ownedElements.map(e => e === artifact ? { ...e, _id: 'MC-OTHER' } : e) }
  const p2 = missingProfileElements(otherMc, full, 'Template')
  assert.deepEqual(p2.map(e => e._type), ['UMLStereotype'])
  assert.equal(p2[0].ownedElements[0].target.$ref, 'MC-OTHER')
  // Metaclass absent: imported first.
  const noMc = { ...old, ownedElements: old.ownedElements.filter(e => e !== artifact && e.name !== 'Prompt') }
  assert.deepEqual(missingProfileElements(noMc, full, 'Template').map(e => e._type), ['UMLMetaClass', 'UMLStereotype'])
  assert.throws(() => missingProfileElements(full, full, 'Unknown'), /no stereotype «Unknown»/)
})

test('Update Knowhere Profile: lists every missing stereotype of an older profile, nothing for a complete one', () => {
  const { missingStereotypes } = require('../lib/profile')
  const full = buildProfile()
  assert.deepEqual(missingStereotypes(full, full), [])
  const old = { ...full, ownedElements: full.ownedElements.filter(e => e.name !== 'Template' && e.name !== 'uses') }
  assert.deepEqual(missingStereotypes(old, full).sort(), ['Template', 'uses'])
  // The real profile embedded in the StarUML-saved acceptance model (pre-Template).
  const raw = JSON.parse(fs.readFileSync(path.join(REPO, 'examples/acceptance/knowhere-acceptance.mdj'), 'utf8'))
  const embedded = raw.ownedElements.find(e => e._type === 'UMLProfile' && e.name === 'Knowhere')
  assert.deepEqual(missingStereotypes(embedded, full), ['Template'])
})

test('non-regression: existing StarUML models raise no Template finding', () => {
  for (const f of ['examples/workflows/support-workflow.mdj', 'examples/workflows/support-workflow-represents.mdj', 'examples/acceptance/knowhere-acceptance.mdj']) {
    assert.deepEqual(findings(fs.readFileSync(path.join(REPO, f), 'utf8')), [], f)
  }
})
