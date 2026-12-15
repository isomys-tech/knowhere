/*
 * Add an input with native UML model elements. Existing attributes can be
 * edited or removed with the ordinary StarUML Property Editor and Explorer.
 */
const inputs = require('./prompt-inputs')

function primitiveType (prompt, name) {
  // Prefer types in the nearest model namespace, otherwise reuse a project
  // primitive. Create an absent type in the Prompt's namespace on demand.
  const owner = prompt._parent
  const local = (owner.ownedElements || []).find(element =>
    element instanceof type.UMLPrimitiveType && element.name === name)
  if (local) return local
  const existing = app.repository.select('@UMLPrimitiveType').find(element => element.name === name)
  return existing || app.factory.createModel({
    id: 'UMLPrimitiveType', parent: owner,
    modelInitializer: element => { element.name = name }
  })
}

async function addSelected () {
  const selected = app.selections.getSelectedModels()
  const prompt = selected.length === 1 ? selected[0] : null
  if (!inputs.declaresInputs(prompt)) {
    app.dialogs.showInfoDialog('Select one «Prompt» and enable Declare Prompt inputs in Edit Knowhere Properties.')
    return
  }
  const typeOptions = inputs.TYPES.map(name => `<option value="${name}">${name}</option>`).join('')
  const template = `<div class="dialog modal" data-title="Knowhere — Add Prompt Parameter">
    <div class="dialog-body">
      <label>Name <input type="text" id="kh-prompt-input-name"></label>
      <label>Type <select id="kh-prompt-input-type">${typeOptions}</select></label>
      <label>Multiplicity <select id="kh-prompt-input-multiplicity">
        <option value="1">1 (required)</option><option value="0..1">0..1 (optional)</option>
      </select></label>
    </div>
    <div class="dialog-footer">
      <button class="k-button dialog-button primary" data-button-id="ok">OK</button>
      <button class="k-button dialog-button" data-button-id="cancel">Cancel</button>
    </div></div>`
  let values
  const dialog = app.dialogs.showModalDialogUsingTemplate(template, true, $dialog => {
    values = {
      name: String($dialog.find('#kh-prompt-input-name').val() || '').trim(),
      primitive: $dialog.find('#kh-prompt-input-type').val(),
      multiplicity: $dialog.find('#kh-prompt-input-multiplicity').val()
    }
  })
  const { buttonId } = await dialog.getPromise()
  if (buttonId !== 'ok' || !values) return
  if (!inputs.NAME.test(values.name) || prompt.attributes.some(attribute => attribute.name === values.name)) {
    app.dialogs.showErrorDialog('Enter a unique input name using letters, digits and underscores, beginning with a letter or underscore.')
    return
  }
  const inputType = primitiveType(prompt, values.primitive)
  if (!inputType) throw new Error('Could not create the UML primitive type.')
  return app.factory.createModel({
    id: 'UMLAttribute', parent: prompt, field: 'attributes',
    modelInitializer: attribute => {
      attribute.name = values.name
      attribute.type = inputType
      attribute.multiplicity = values.multiplicity
    }
  })
}

module.exports = { addSelected }
