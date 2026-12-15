const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const os = require('node:os')
const { Worker } = require('node:worker_threads')
const { LANGUAGE_VERSION, LEGACY_LANGUAGE_VERSION } = require('../lib/definitions')
const { makeModel } = require('./fixture')
const { inspect } = require('../tools/mdj-inspect')
const { loadJson, loadFile } = require('../tools/mdj-loader')
const ref = $ref => ({ $ref })

function fixture (value) {
  const m = makeModel()
  const prompt = m.element('prompt', 'Contract', {
    intent: 'Review a proposed change.',
    ...(value !== undefined ? { declaresInputs: value } : {})
  })
  const primitive = name => {
    const element = { _type: 'UMLPrimitiveType', _id: 'type-' + name, _parent: ref(m.model._id), name }
    m.model.ownedElements.push(element)
    return element
  }
  prompt.attributes = []
  function add (name, type, multiplicity) {
    const attribute = {
      _type: 'UMLAttribute', _id: 'attr-' + prompt.attributes.length, _parent: ref(prompt._id),
      name, type: ref(type._id), ...(multiplicity !== undefined ? { multiplicity } : {})
    }
    prompt.attributes.push(attribute)
    return attribute
  }
  const output = () => inspect(loadJson(JSON.stringify(m.project)))
  return { m, prompt, primitive, add, output }
}

test('inspection distinguishes explicitly empty and absent contracts', () => {
  for (const value of [undefined, false]) {
    const { add, primitive, output } = fixture(value)
    const legacy = add('not an input!', primitive('String'), '*')
    legacy.type = 'ordinary UML type name'
    const result = output()
    assert.equal('inputParameters' in result.elements[0], false)
    assert.equal(result.counts.errors, 0)
  }
  const result = fixture(true).output()
  assert.deepEqual(result.elements[0].inputParameters, [])
  assert.equal(result.counts.errors, 0)
})

test('direct UML attributes give ordered names, primitive types and cardinalities after serialization', () => {
  const { add, primitive, output } = fixture(true)
  const string = primitive('String')
  const task = add('taskId', string, '1')
  const retries = add('retries', primitive('Integer'), '0..1')
  const detailed = add('detailed', primitive('Boolean'))
  const criteria = add('criteria', string, '1..1')
  const result = output()
  assert.equal(result.counts.errors, 0)
  assert.deepEqual(result.elements[0].inputParameters, [
    { id: task._id, name: 'taskId', type: 'string', required: true },
    { id: retries._id, name: 'retries', type: 'integer', required: false },
    { id: detailed._id, name: 'detailed', type: 'boolean', required: true },
    { id: criteria._id, name: 'criteria', type: 'string', required: true }
  ])
})

test('invalid input names, references, types, ownership and multiplicities are diagnosed', () => {
  const { prompt, add, primitive, output } = fixture(true)
  const unknown = primitive('UnlimitedNatural')
  const one = add('bad-name', unknown, '1..*')
  const two = add('duplicate', unknown, '1')
  two.type = ref('not-in-project')
  add('duplicate', primitive('Boolean'), '1').type = 'Boolean'
  const four = add('unowned', primitive('Boolean'), '1')
  four._parent = ref(unknown._id)
  const result = output()
  const rules = result.validation.map(v => v.rule)
  assert.ok(rules.includes('KH-V001'))
  assert.ok(rules.includes('PR-V004'))
  const diagnostic = result.validation.find(v => v.rule === 'PR-V004')
  assert.equal(diagnostic.id, prompt._id)
  for (const expected of [one._id, two._id, four._id, 'invalid input name', 'duplicate input name', 'must reference', 'multiplicity must be', 'invalid directly owned']) {
    assert.ok(diagnostic.detail.includes(expected))
  }
})

test('objects embedded in the type field and missing or duplicate parameter identities are invalid', () => {
  const { prompt, primitive, add, output } = fixture(true)
  const string = primitive('String')
  const inline = add('one', string, '1')
  inline.type = { _type: 'UMLPrimitiveType', _id: 'inline', name: 'String', _parent: string._parent }
  const missing = add('two', string, '1')
  delete missing._id
  const duplicate = add('three', string, '1')
  duplicate._id = inline._id
  const malformedNamespace = primitive('Integer')
  malformedNamespace._parent = { ownedElements: 'invalid' }
  add('four', malformedNamespace, '1')
  const result = output()
  const diagnostic = result.validation.find(v => v.rule === 'PR-V004')
  assert.equal(diagnostic.id, prompt._id)
  assert.match(diagnostic.detail, /one .*type must reference/)
  assert.match(diagnostic.detail, /two .*missing input id/)
  assert.match(diagnostic.detail, /three .*duplicate input id/)
  assert.match(diagnostic.detail, /four .*type must reference/)
})

test('marker must be uniquely encoded as a native Boolean Tag', () => {
  const { m, prompt, output } = fixture(true)
  const marker = prompt.tags.find(t => t.name === 'declaresInputs')
  const duplicate = { ...marker, _id: 'duplicate-marker', checked: false }
  prompt.tags.push(duplicate)
  assert.ok(output().validation.some(v => v.rule === 'PR-V003'))
  prompt.tags.pop()
  marker.checked = 'true'
  assert.ok(output().validation.some(v => v.rule === 'PR-V003'))
  marker.kind = 'string'
  assert.ok(output().validation.some(v => v.rule === 'PR-V003'))
  marker.kind = 'boolean'
  delete marker.checked
  const result = output()
  assert.equal(result.counts.errors, 0)
  assert.equal('inputParameters' in result.elements[0], false)
  marker._parent = ref(m.model._id)
  assert.ok(output().validation.some(v => v.rule === 'PR-V003'))
})

test('shipped .mdj example exposes optional, required, empty and legacy cases', () => {
  const model = loadFile(path.resolve(__dirname, '../../examples/prompt-inputs/prompt-inputs.mdj'))
  const result = inspect(model)
  assert.equal(result.counts.errors, 0)
  const [codeReview, empty, legacy] = result.elements
  assert.deepEqual(codeReview.inputParameters.map(p => p.required), [true, false])
  assert.deepEqual(empty.inputParameters, [])
  assert.equal('inputParameters' in legacy, false)
})

test('PR-004 requires the new model version even for an explicitly empty contract', () => {
  const historical = fixture(false)
  const metadata = historical.prompt.tags.find(tag => tag.name === 'declaresInputs')
  metadata.kind = 'string'
  metadata.value = 'unrelated UML metadata'
  delete metadata.checked
  historical.m.profile.tags[0].value = LEGACY_LANGUAGE_VERSION
  assert.deepEqual(historical.output().validation, [])
  assert.equal('inputParameters' in historical.output().elements[0], false)

  const legacyWithInputs = fixture(true)
  legacyWithInputs.m.profile.tags[0].value = LEGACY_LANGUAGE_VERSION
  assert.deepEqual(legacyWithInputs.output().validation.map(f => f.rule), ['PR-V005'])
  const marker = legacyWithInputs.prompt.tags.find(tag => tag.name === 'declaresInputs')
  legacyWithInputs.prompt.tags.push({ ...marker, _id: 'duplicate-opt-in' })
  assert.deepEqual(legacyWithInputs.output().validation.map(f => f.rule), ['PR-V003'])
  legacyWithInputs.prompt.tags.pop()
  legacyWithInputs.m.profile.tags[0].value = LANGUAGE_VERSION
  assert.deepEqual(legacyWithInputs.output().validation, [])
})

test('CLI qualification requires one supported profile and blocks incompatible Prompt contracts', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'knowhere-qualification-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const file = path.join(dir, 'model.mdj')
  const cli = path.resolve(__dirname, '../tools/mdj-inspect.js')
  const run = async (m, qualify = true) => {
    fs.writeFileSync(file, JSON.stringify(m.project))
    const worker = new Worker(cli, { argv: qualify ? ['--qualify', file] : [file], stdout: true })
    const exit = new Promise((resolve, reject) => worker.once('exit', resolve).once('error', reject))
    let stdout = ''
    for await (const chunk of worker.stdout) stdout += chunk
    return { exit: await exit, output: JSON.parse(stdout) }
  }
  const current = fixture(true).m
  const historical = fixture(false).m
  historical.profile.tags[0].value = LEGACY_LANGUAGE_VERSION
  for (const model of [current, historical]) {
    const { exit, output } = await run(model)
    assert.equal(exit, 0)
    assert.deepEqual(output.qualification, { accepted: true, reasons: [] })
  }

  current.profile.tags[0].value = LEGACY_LANGUAGE_VERSION
  const incompatibleContract = await run(current)
  assert.equal(incompatibleContract.exit, 1)
  assert.ok(incompatibleContract.output.validation.some(f => f.rule === 'PR-V005'))
  assert.equal(incompatibleContract.output.qualification.accepted, false)

  historical.profile.tags[0].value = '0.1.0-alpha.99'
  const diagnostic = await run(historical, false)
  assert.equal(diagnostic.exit, 0)
  assert.equal('qualification' in diagnostic.output, false)
  assert.ok(diagnostic.output.validation.some(f => f.rule === 'VR-V002'))
  const unknown = await run(historical)
  assert.equal(unknown.exit, 1)
  assert.equal(unknown.output.qualification.accepted, false)

  historical.profile.tags[0].value = LEGACY_LANGUAGE_VERSION
  historical.profile.tags.push({ ...historical.profile.tags[0], _id: 'duplicate-version', value: LANGUAGE_VERSION })
  const ambiguous = await run(historical)
  assert.equal(ambiguous.exit, 1)
  assert.ok(ambiguous.output.validation.some(f => f.rule === 'VR-V001'))

  const noProfile = { project: { _type: 'Project', _id: 'empty', ownedElements: [] } }
  assert.equal((await run(noProfile)).exit, 1)
  historical.profile.tags.pop()
  const secondProfile = { ...historical.profile, _id: 'second-profile', tags: [], ownedElements: [] }
  historical.project.ownedElements.push(secondProfile)
  assert.equal((await run(historical)).exit, 1)
})
