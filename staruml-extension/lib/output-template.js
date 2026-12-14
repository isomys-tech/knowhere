/*
 * Expected deliverable of an Action (StarUML renderer).
 * specs/45-mappings-uml/workflow.md §5.1, WF-009.
 *
 * StarUML Actions have no Knowhere property. Like 'represents' on a partition
 * (lib/partition.js), the template is stored in a Tag named 'outputTemplate' of
 * kind 'reference': Tag.reference is a model reference serialized as
 * {"$ref": id}, never a name. Cardinality 0..1.
 */
const defs = require('./definitions')
const mu = require('./model-utils')

const isTemplate = e => { const c = mu.conceptOf(e); return !!c && c.id === 'template' }

// Every «Template» of the current project, sorted by name.
function templates () {
  return app.repository.getInstancesOf(['UMLArtifact']).filter(isTemplate)
    .sort((a, b) => String(a.name).localeCompare(String(b.name)))
}

function setOutputTemplate (action, template) {
  const kind = type.Tag.TK_REFERENCE || 'reference'
  const tags = mu.outputTemplateTags(action)
  // Keep exactly one Tag (cardinality 0..1).
  if (tags.length > 1) app.engine.deleteElements(tags.slice(1), [])
  const tag = tags[0]
  if (tag) {
    if (tag.kind !== kind) app.engine.setProperty(tag, 'kind', kind)
    if (tag.reference !== template) app.engine.setProperty(tag, 'reference', template)
    return tag
  }
  return app.factory.createModel({
    id: 'Tag',
    parent: action,
    field: 'tags',
    modelInitializer: t => {
      t.name = defs.OUTPUT_TEMPLATE_TAG
      t.kind = kind
      t.reference = template
    }
  })
}

function clearOutputTemplate (action) {
  const tags = mu.outputTemplateTags(action)
  if (tags.length > 0) app.engine.deleteElements(tags, [])
}

function selectedAction () {
  const selected = app.selections.getSelectedModels()
  const action = selected.length === 1 && selected[0] instanceof type.UMLAction ? selected[0] : null
  if (!action) app.dialogs.showInfoDialog('Select exactly one Action.')
  return action
}

// Menu command: pick the «Template» the selected Action must produce.
async function setOutputTemplateCommand () {
  const action = selectedAction()
  if (!action) return
  const { buttonId, returnValue } = await app.elementPickerDialog
    .showDialog('Select the «Template» this Action must produce', mu.outputTemplateOf(action), type.UMLArtifact)
    .getPromise()
  if (buttonId !== 'ok' || !returnValue) return
  if (!isTemplate(returnValue)) {
    app.dialogs.showInfoDialog('Select a «Template» (an Artifact created with Knowhere — Elements > Template).')
    return
  }
  setOutputTemplate(action, returnValue)
}

// Menu command: remove the expected deliverable of the selected Action.
function clearOutputTemplateCommand () {
  const action = selectedAction()
  if (action) clearOutputTemplate(action)
}

module.exports = { templates, setOutputTemplate, clearOutputTemplate, setOutputTemplateCommand, clearOutputTemplateCommand }
