/*
 * Activity partition responsibility (StarUML renderer).
 * specs/45-mappings-uml/workflow.md, WF-004 (Guardian decision D-ACT-1).
 *
 * StarUML 7 has no ActivityPartition.represents. The reference is stored in a
 * Tag named 'represents' of kind 'reference': Tag.reference is a model
 * reference serialized as {"$ref": id}, never a name.
 */
const mu = require('./model-utils')

function setRepresents (partition, element) {
  const kind = type.Tag.TK_REFERENCE || 'reference'
  const tag = mu.representsTag(partition)
  if (tag) {
    if (tag.kind !== kind) app.engine.setProperty(tag, 'kind', kind)
    if (tag.reference !== element) app.engine.setProperty(tag, 'reference', element)
    return tag
  }
  return app.factory.createModel({
    id: 'Tag',
    parent: partition,
    field: 'tags',
    modelInitializer: t => {
      t.name = mu.REPRESENTS_TAG
      t.kind = kind
      t.reference = element
    }
  })
}

// Menu command: pick the existing element represented by the selected swimlane.
async function setPartitionElement () {
  const selected = app.selections.getSelectedModels()
  const partition = selected.length === 1 && selected[0] instanceof type.UMLActivityPartition ? selected[0] : null
  if (!partition) {
    app.dialogs.showInfoDialog('Select exactly one swimlane (Activity Partition).')
    return
  }
  const current = mu.representedElement(partition)
  const { buttonId, returnValue } = await app.elementPickerDialog
    .showDialog('Select the existing element responsible for this swimlane', current, type.UMLModelElement)
    .getPromise()
  if (buttonId !== 'ok' || !returnValue) return
  if (returnValue instanceof type.UMLActivityPartition || returnValue instanceof type.UMLActivity) {
    app.dialogs.showInfoDialog('Select an architectural element (for example an «Agent» or a «Human»), not a swimlane or an activity.')
    return
  }
  setRepresents(partition, returnValue)
}

module.exports = { setRepresents, setPartitionElement }
