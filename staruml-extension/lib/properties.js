/*
 * Knowhere property editing (StarUML renderer).
 *
 * - setProperty(): single write path used by the dialog and the acceptance
 *   builder (Tag value, or UML attribute for 'uml' properties).
 * - editSelected(): minimal form dialog generated from lib/definitions.js
 *   (strings, multiline strings, enum dropdowns, set multi-selection), or,
 *   for a UML Action, its 'outputTemplate' («Template» dropdown).
 * Native StarUML Tag editing remains available as a fallback.
 */
const mu = require('./model-utils')
const caps = require('./capabilities')
const { newTag } = require('./create')

function setProperty (elem, prop, value) {
  if (prop.type === 'uml') {
    if (elem[prop.name] !== value) app.engine.setProperty(elem, prop.name, value)
    return
  }
  const tag = mu.findTag(elem, prop.name)
  const field = prop.type === 'boolean' ? 'checked' : 'value'
  if (tag) {
    if (tag[field] !== value) app.engine.setProperty(tag, field, value)
  } else if (value !== '' && value !== false) {
    // engine.addItem does not register new objects: use the factory (documented pattern).
    const template = newTag(elem, prop)
    app.factory.createModel({
      id: 'Tag',
      parent: elem,
      field: 'tags',
      modelInitializer: t => {
        t.name = template.name
        t.kind = template.kind
        t.options = template.options
        t[field] = value
      }
    })
  }
}

function esc (s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function fieldHtml (prop, value, i) {
  const label = `<label style="display:block;font-weight:bold;margin-top:8px">${esc(prop.name)}${prop.required ? ' *' : ''}</label>`
  const id = `kh-field-${i}`
  if (prop.type === 'boolean') {
    return `<label style="display:block;margin-top:8px"><input type="checkbox" id="${id}"${value === true ? ' checked' : ''}> Declare Prompt inputs</label>
      <p>Enabling this makes all directly owned UML attributes inputs. Disabling it keeps the attributes. Use the view’s Suppress Attributes setting to control their display.</p>`
  }
  if (prop.type === 'enum') {
    const opts = ['', ...prop.values].map(v => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${v === '' ? '(not set)' : esc(v)}</option>`).join('')
    return label + `<select id="${id}" style="width:100%">${opts}</select>`
  }
  if (prop.type === 'set') {
    const selected = caps.parse(value, prop.values).values
    return label + prop.values.map((v, j) =>
      `<label style="display:inline-block;margin-right:12px"><input type="checkbox" id="${id}-${j}"${selected.includes(v) ? ' checked' : ''}> ${esc(v)}</label>`).join('')
  }
  if (prop.multiline) {
    return label + `<textarea id="${id}" rows="${prop.rows || 3}" style="width:100%">${esc(value)}</textarea>`
  }
  return label + `<input type="text" id="${id}" style="width:100%" value="${esc(value)}">`
}

function readField ($dlg, prop, i) {
  const id = `kh-field-${i}`
  if (prop.type === 'boolean') return $dlg.find(`#${id}`).is(':checked')
  if (prop.type === 'set') {
    const selected = prop.values.filter((v, j) => $dlg.find(`#${id}-${j}`).is(':checked'))
    return caps.serialize(selected, prop.values)
  }
  return String($dlg.find(`#${id}`).val() || '').trim()
}

// Knowhere property of a UML Action: its expected deliverable, 'outputTemplate'
// (specs/45-mappings-uml/workflow.md §5.1, WF-009). A dropdown of the project's
// «Template» elements; nothing is written when the selection is unchanged.
async function editActionOutputTemplate (action) {
  const outputTemplate = require('./output-template')
  const list = outputTemplate.templates()
  const current = mu.outputTemplateOf(action)
  const initial = current ? String(list.indexOf(current)) : ''
  const invalid = !current && mu.outputTemplateTags(action).some(t => t.kind !== 'reference' ? !mu.isBlank(t.value) : !!t.reference)
  const opts = ['<option value="">(none)</option>', ...list.map((t, i) =>
    `<option value="${i}"${String(i) === initial ? ' selected' : ''}>${esc(t.name || t._id)}</option>`)].join('')
  const notes = [
    list.length === 0 ? 'No «Template» in this project yet: create one with Knowhere — Elements > Template.' : '',
    invalid ? 'The current outputTemplate is invalid (see Validate Knowhere Model, WF-V013). Choose a «Template» to replace it.' : ''
  ].filter(Boolean).map(n => `<p style="opacity:.8;margin-top:8px">${esc(n)}</p>`).join('')
  const template = `<div class="dialog modal" data-title="Knowhere — Action: ${esc(action.name)}">
    <div class="dialog-body" style="width:520px">
      <label style="display:block;font-weight:bold;margin-top:8px">outputTemplate</label>
      <select id="kh-output-template" style="width:100%">${opts}</select>${notes}
      <p style="opacity:.7;margin-top:10px">The «Template» this Action must produce. (none) = free deliverable format.</p></div>
    <div class="dialog-footer">
      <button class="k-button dialog-button primary" data-button-id="ok">OK</button>
      <button class="k-button dialog-button" data-button-id="cancel">Cancel</button>
    </div></div>`
  let choice = null
  const dlg = app.dialogs.showModalDialogUsingTemplate(template, true, $dlg => {
    choice = String($dlg.find('#kh-output-template').val() || '')
  })
  const { buttonId } = await dlg.getPromise()
  if (buttonId !== 'ok' || choice === null || choice === initial) return
  if (choice === '') outputTemplate.clearOutputTemplate(action)
  else outputTemplate.setOutputTemplate(action, list[Number(choice)])
}

async function editSelected () {
  const selected = app.selections.getSelectedModels()
  const elem = selected.length === 1 ? selected[0] : null
  const concept = elem ? mu.conceptOf(elem) : null
  if (!concept && elem instanceof type.UMLAction) return editActionOutputTemplate(elem)
  if (!concept) {
    app.dialogs.showInfoDialog('Select exactly one Knowhere element (created from the Knowhere Toolbox) or one Action.')
    return
  }
  const props = concept.properties
  if (props.length === 0) {
    app.dialogs.showInfoDialog(`«${concept.stereotype}» has no Knowhere properties.`)
    return
  }
  const initial = props.map(p => mu.propertyValue(elem, p))
  const body = props.map((p, i) => fieldHtml(p, initial[i], i)).join('')
  const template = `<div class="dialog modal" data-title="Knowhere — ${esc(concept.label)}: ${esc(elem.name)}">
    <div class="dialog-body" style="width:520px;max-height:70vh;overflow:auto">${body}
      <p style="opacity:.7;margin-top:10px">* required. Empty = not set (free implementation choice).</p></div>
    <div class="dialog-footer">
      <button class="k-button dialog-button primary" data-button-id="ok">OK</button>
      <button class="k-button dialog-button" data-button-id="cancel">Cancel</button>
    </div></div>`
  let values = null
  const dlg = app.dialogs.showModalDialogUsingTemplate(template, true, $dlg => {
    values = props.map((p, i) => readField($dlg, p, i))
  })
  const { buttonId } = await dlg.getPromise()
  if (buttonId !== 'ok' || !values) return
  props.forEach((p, i) => {
    if (p.type === 'boolean' && values[i] === (initial[i] === true)) return
    setProperty(elem, p, values[i])
  })
}

module.exports = { setProperty, editSelected }
