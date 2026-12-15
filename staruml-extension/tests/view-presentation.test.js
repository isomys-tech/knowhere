const test = require('node:test')
const assert = require('node:assert/strict')
const { install } = require('../lib/view-presentation')
const { createElement } = require('../lib/create')
const { loadJson } = require('../tools/mdj-loader')

function nativeViews () {
  class UMLInterfaceView {
    stereotypeDisplay = 'icon'
    suppressOperations = false
    getStereotypeLabelText () { return '«interface»' }
  }
  class UMLArtifactView {
    stereotypeDisplay = 'icon'
    suppressAttributes = true
    showMultiplicity = false
    initialize () {}
    getStereotypeLabelText () { return '«artifact»' }
  }
  class CustomNoteView {
    sizeObject (canvas) { return canvas.measure(this.text) }
    drawObject (canvas) { return canvas.draw(this.text) }
  }
  class UMLConstraintView extends CustomNoteView {
    update () {
      const { model } = this
      this.text = (model.stereotype ? model.getStereotypeString() + '\n' : '') + '{' + model.specification + '}'
    }
  }
  return { UMLInterfaceView, UMLArtifactView, UMLConstraintView }
}

function profileWithStereotypes (classType) {
  const profile = { _type: 'UMLProfile', name: 'Knowhere', ownedElements: [] }
  for (const name of ['Tool', 'Prompt', 'Policy', 'Template']) {
    profile.ownedElements.push(Object.assign(new classType(), { _type: 'UMLStereotype', _parent: profile, name }))
  }
  return profile
}

function modelFormatting () {
  return '«' + (this.stereotype.name || this.stereotype) + '»'
}

test('toolbox creation uses native views, profile references and readable labels', t => {
  class UMLStereotype {}
  const profile = profileWithStereotypes(UMLStereotype)
  const types = { ...nativeViews(), UMLStereotype, Tag: class {} }
  const diagram = { _parent: { ownedElements: [] }, ownedViews: [] }
  const editor = {}
  const newModel = (_type, name) => ({ _type, name, tags: [], getStereotypeString: modelFormatting })
  const previous = { type: globalThis.type, app: globalThis.app }
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key]
      else globalThis[key] = value
    }
  })
  globalThis.type = types
  globalThis.app = {
    repository: { get: () => profile },
    diagrams: { getCurrentDiagram: () => diagram, getEditor: () => editor },
    factory: {
      createModelAndView (options) {
        const model = newModel(options.id, options['generate-name'])
        options.modelInitializer(model)
        const view = Object.assign(new types[options.id + 'View'](), { model })
        options.viewInitializer(view)
        return view
      },
      createModel (options) {
        const model = newModel(options.id)
        options.modelInitializer(model)
        return model
      },
      createViewOf ({ model }) {
        return Object.assign(new types.UMLConstraintView(), { model })
      }
    }
  }
  install(types)

  const tool = createElement({ knowhere: 'tool', diagram, editor })
  const prompt = createElement({ knowhere: 'prompt', diagram, editor })
  const policy = createElement({ knowhere: 'policy', diagram, editor })
  for (const [view, metaclass, stereotype] of [[tool, 'UMLInterface', 'Tool'], [prompt, 'UMLArtifact', 'Prompt'], [policy, 'UMLConstraint', 'Policy']]) {
    assert.ok(view instanceof types[metaclass + 'View'])
    assert.equal(view.model._type, metaclass)
    assert.strictEqual(view.model.stereotype, profile.ownedElements.find(st => st.name === stereotype))
  }
  assert.equal(tool.stereotypeDisplay, 'label')
  assert.equal(tool.suppressOperations, true)
  assert.equal(tool.getStereotypeLabelText(), '«Tool»')
  assert.equal(prompt.stereotypeDisplay, 'label')
  assert.equal(prompt.getStereotypeLabelText(), '«Prompt»')
  policy.update()
  assert.equal(policy.drawObject({ draw: text => text }), 'Policy1\n«Policy»\n{}')
  assert.equal(policy.model.specification, '')
})

test('existing native views use their reopened model references without a view migration', () => {
  const types = nativeViews()
  install(types)
  install(types)
  const profile = { _type: 'UMLProfile', name: 'Knowhere', _id: 'p' }
  const ref = $ref => ({ $ref })
  const data = [
    profile,
    ...['Tool', 'Prompt', 'Policy'].map(name => ({ _type: 'UMLStereotype', _id: name, name, _parent: ref('p') })),
    { _type: 'UMLInterface', _id: 't', name: 'Customer lookup', stereotype: ref('Tool'), operations: [{ _id: 'op', _type: 'UMLOperation', name: 'lookup' }] },
    { _type: 'UMLArtifact', _id: 'pr', name: 'Lookup prompt', stereotype: ref('Prompt') },
    { _type: 'UMLConstraint', _id: 'po', name: 'Consent', stereotype: ref('Policy'), specification: 'Consent is required.', constrainedElements: [ref('t')] },
    { _type: 'UMLInterfaceView', _id: 'vt', model: ref('t'), stereotypeDisplay: 'label', suppressOperations: false },
    { _type: 'UMLArtifactView', _id: 'vpr', model: ref('pr'), stereotypeDisplay: 'decoration-label' },
    { _type: 'UMLConstraintView', _id: 'vpo', model: ref('po') }
  ]
  const encoded = JSON.stringify(data)
  const { byId } = loadJson(encoded)
  const views = ['vt', 'vpr', 'vpo'].map(id => {
    const saved = byId.get(id)
    saved.model.getStereotypeString = modelFormatting
    return Object.assign(new types[saved._type](), saved)
  })
  const [tool, prompt, policy] = views
  assert.equal(tool.getStereotypeLabelText(), '«Tool»')
  assert.equal(prompt.getStereotypeLabelText(), '«Prompt»')
  assert.equal(prompt.stereotypeDisplay, 'decoration-label')
  assert.equal(tool.suppressOperations, false)
  assert.strictEqual(tool.model.operations[0], byId.get('op'))
  assert.strictEqual(policy.model.constrainedElements[0], tool.model)
  policy.update()
  const canvas = { measure: text => text, draw: text => text }
  assert.equal(policy.sizeObject(canvas), 'Consent\n«Policy»\n{Consent is required.}')
  policy.model.name = 'Customer consent'
  assert.equal(policy.drawObject(canvas), 'Customer consent\n«Policy»\n{Consent is required.}')
  assert.equal(policy.text, '«Policy»\n{Consent is required.}')
  assert.equal(policy.model.specification, 'Consent is required.')
})

test('native formatting remains in place for non-targeted and malformed stereotypes', () => {
  const types = nativeViews()
  install(types)
  const { ownedElements: [tool, prompt, policy, template] } = profileWithStereotypes(class {})
  const construct = (name, model) => Object.assign(new types[name](), { model })
  const interfaceView = construct('UMLInterfaceView', { _type: 'UMLInterface', stereotype: 'Tool' })
  assert.equal(interfaceView.getStereotypeLabelText(), '«interface»')
  interfaceView.model.stereotype = { ...tool, _parent: { _type: 'UMLProfile', name: 'Other profile' } }
  assert.equal(interfaceView.getStereotypeLabelText(), '«interface»')
  interfaceView.model.stereotype = prompt
  assert.equal(interfaceView.getStereotypeLabelText(), '«interface»')
  const artifactView = construct('UMLArtifactView', { _type: 'UMLArtifact', stereotype: template })
  assert.equal(artifactView.getStereotypeLabelText(), '«artifact»')
  const constraint = construct('UMLConstraintView', { _type: 'UMLConstraint', name: 'Plain constraint', specification: 'Native constraint.' })
  constraint.update()
  assert.equal(constraint.drawObject({ draw: text => text }), '{Native constraint.}')
  constraint.model.stereotype = policy
  constraint.model.getStereotypeString = modelFormatting
  constraint.update()
  assert.throws(() => constraint.drawObject({ draw: () => { throw new Error('Canvas failure') } }), /Canvas failure/)
  assert.equal(constraint.text, '«Policy»\n{Native constraint.}')
})

test('new views show declared Prompt inputs, and saved style and unrelated artifacts keep native defaults', () => {
  const types = nativeViews()
  install(types)
  const { ownedElements: [, prompt, , template] } = profileWithStereotypes(class {})
  const marked = {
    _type: 'UMLArtifact',
    stereotype: prompt,
    tags: []
  }
  marked.tags.push({ _type: 'Tag', _parent: marked, name: 'declaresInputs', kind: 'boolean', checked: true })
  const newView = Object.assign(new types.UMLArtifactView(), { model: marked })
  newView.initialize()
  assert.equal(newView.stereotypeDisplay, 'label')
  assert.equal(newView.suppressAttributes, false)
  assert.equal(newView.showMultiplicity, true)
  const reopened = Object.assign(new types.UMLArtifactView(), { model: marked, suppressAttributes: true })
  assert.equal(reopened.suppressAttributes, true)
  const other = Object.assign(new types.UMLArtifactView(), { model: { ...marked, stereotype: template } })
  other.initialize()
  assert.equal(other.suppressAttributes, true)
})
