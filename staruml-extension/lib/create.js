/*
 * Creation commands driven by lib/definitions.js (StarUML renderer).
 *
 * Elements are created with app.factory.createModelAndView. The stereotype
 * reference and the Knowhere Tags are set in modelInitializer, so that the
 * element and its Tags are inserted by a single operation (one Undo).
 */
const defs = require('./definitions')
const profile = require('./profile')
const mu = require('./model-utils')

function newTag (owner, prop) {
  const tag = new type.Tag()
  tag._parent = owner
  tag.name = prop.name
  if (prop.type === 'enum') {
    tag.kind = type.Tag.TK_ENUM || 'enum'
    tag.options = prop.values.join('\n')
  } else if (prop.type === 'boolean') {
    tag.kind = type.Tag.TK_BOOLEAN || 'boolean'
  } else {
    tag.kind = type.Tag.TK_STRING || 'string'
  }
  tag.value = ''
  return tag
}

function initKnowhereModel (model, concept, st) {
  model.stereotype = st
  for (const prop of concept.properties) {
    if (prop.type !== 'uml' && prop.type !== 'boolean') model.tags.push(newTag(model, prop))
  }
}

function initView (view) {
  if ('stereotypeDisplay' in view) view.stereotypeDisplay = 'label'
  if ('showProperty' in view) view.showProperty = false
  if ('suppressAttributes' in view) view.suppressAttributes = true
  if ('suppressOperations' in view) view.suppressOperations = true
}

// Toolbox command: create a Knowhere element (not Policy) on a diagram.
// options: toolbox options (diagram, x1, y1, x2, y2, editor, ...) + { knowhere: <concept id> }
function createElement (options) {
  const concept = defs.conceptById(options.knowhere)
  if (!concept) throw new Error('Unknown Knowhere concept: ' + options.knowhere)
  if (concept.id === 'policy') return createPolicy(options)
  const st = profile.stereotype(concept.stereotype)
  const diagram = options.diagram
  const container = concept.id === 'runtime' && options.headView && options.headView instanceof type.UMLPackageView ? options.headView : null
  const parent = container ? options.headModel : (options.parent || diagram._parent)
  const baseName = concept.label.replace(/\s+/g, '')
  return app.factory.createModelAndView({
    id: concept.metaclass,
    parent,
    diagram,
    editor: options.editor,
    x1: options.x1, y1: options.y1, x2: options.x2, y2: options.y2,
    containerView: options.containerView,
    // A Runtime drawn inside an Environment (Package view) is owned by it,
    // through StarUML's native 'container-views' factory option.
    tailView: options.tailView, headView: options.headView,
    tailModel: options.tailModel, headModel: options.headModel,
    ...(concept.id === 'runtime' ? { 'container-views': ['UMLPackageView'] } : {}),
    'generate-name': baseName,
    modelInitializer: model => {
      // Some StarUML factories (e.g. Actor) ignore 'generate-name'.
      if (!model.name) model.name = uniqueName(parent, baseName)
      initKnowhereModel(model, concept, st)
    },
    viewInitializer: initView
  })
}

// Toolbox command: create a relation between two views.
// options.knowhereRelation: 'uses' | 'enforces' | 'requires-tool' | 'provides-tool'
function createRelation (options) {
  const kind = options.knowhereRelation
  let id = 'UMLDependency'
  let st = null
  if (kind === 'uses' || kind === 'enforces') st = profile.stereotype(defs.RELATIONS.find(r => r.id === kind).stereotype)
  else if (kind === 'provides-tool') id = 'UMLInterfaceRealization'
  else if (kind !== 'requires-tool') throw new Error('Unknown Knowhere relation: ' + kind)
  return app.factory.createModelAndView({
    id,
    parent: options.tailModel || options.parent,
    diagram: options.diagram,
    editor: options.editor,
    x1: options.x1, y1: options.y1, x2: options.x2, y2: options.y2,
    tailView: options.tailView, headView: options.headView,
    tailModel: options.tailModel, headModel: options.headModel,
    modelInitializer: st ? (model => { model.stereotype = st }) : undefined,
    viewInitializer: view => { if ('stereotypeDisplay' in view) view.stereotypeDisplay = 'label' }
  })
}

function uniqueName (owner, base) {
  const names = new Set((owner.ownedElements || []).map(e => e.name))
  let i = 1
  while (names.has(base + i)) i++
  return base + i
}

// Create a «Policy» (UML Constraint) owned by `owner`.
// SB-2 (approved): when created from an element context, constrainedElements = [owner].
// options: { owner?, diagram?, x1?, y1?, fromElementContext? }
function createPolicy (options) {
  const concept = defs.conceptById('policy')
  const st = profile.stereotype(concept.stereotype)
  const diagram = options.diagram || app.diagrams.getCurrentDiagram()
  const owner = options.owner || (diagram ? diagram._parent : app.project.getProject())
  const scoped = !!options.fromElementContext
  const policy = app.factory.createModel({
    id: 'UMLConstraint',
    parent: owner,
    field: 'ownedElements',
    modelInitializer: model => {
      model.name = uniqueName(owner, 'Policy')
      model.specification = ''
      initKnowhereModel(model, concept, st)
      if (scoped) model.constrainedElements = [owner]
    }
  })
  let view = null
  if (diagram && policy) {
    const ownerView = diagram.ownedViews.find(v => v.model === owner)
    const x = options.x1 != null ? options.x1 : (ownerView ? ownerView.left + ownerView.width + 40 : 40)
    const y = options.y1 != null ? options.y1 : (ownerView ? ownerView.top : 40)
    view = addViewOf(policy, diagram, x, y)
  }
  return view || policy
}

// factory.createViewOf adds the view to the diagram of the CURRENT editor
// (createViewAndRelationships uses editor.diagram), so make `diagram` current first.
function addViewOf (model, diagram, x, y) {
  try {
    if (app.diagrams.getCurrentDiagram() !== diagram) app.diagrams.setCurrentDiagram(diagram)
    const view = app.factory.createViewOf({ model, diagram, editor: app.diagrams.getEditor(), x, y })
    return view && view.model === model ? view : null
  } catch (e) {
    console.warn('[Knowhere] view not created on this diagram:', e.message)
    return null
  }
}

// Model-only relation (no view), e.g. when one end cannot be shown on the diagram.
function createRelationModelOnly (kind, source, target) {
  const rel = defs.RELATIONS.find(r => r.id === kind)
  const dep = new type.UMLDependency()
  dep.source = source
  dep.target = target
  if (rel) dep.stereotype = profile.stereotype(rel.stereotype)
  app.engine.addModel(source, 'ownedElements', dep)
  return app.repository.get(dep._id) || dep
}

// Menu command: add a Policy to the selected element (element context).
function addPolicyToSelection () {
  const selected = app.selections.getSelectedModels()
  if (selected.length !== 1) {
    app.dialogs.showInfoDialog('Select exactly one element to attach the Policy to.')
    return null
  }
  return createPolicy({ owner: selected[0], fromElementContext: true })
}

// Menu command: set constrainedElements of the selected Policy to the other
// selected elements (deterministic scope, SB-2).
function setPolicyScopeFromSelection () {
  const selected = app.selections.getSelectedModels()
  const policies = selected.filter(e => mu.conceptOf(e) && mu.conceptOf(e).id === 'policy')
  if (policies.length !== 1) {
    app.dialogs.showInfoDialog('Select exactly one «Policy» and the elements it constrains.')
    return
  }
  const policy = policies[0]
  const scope = selected.filter(e => e !== policy)
  setConstrainedElements(policy, scope)
}

function setConstrainedElements (policy, elements) {
  for (const e of [...policy.constrainedElements]) app.engine.removeItem(policy, 'constrainedElements', e)
  for (const e of elements) app.engine.addItem(policy, 'constrainedElements', e)
}

module.exports = {
  createElement, createRelation, createPolicy, addPolicyToSelection,
  setPolicyScopeFromSelection, setConstrainedElements, newTag, addViewOf, createRelationModelOnly
}
