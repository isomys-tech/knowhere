/*
 * On-demand validation (StarUML renderer). StarUML's own Validation panel
 * only runs rules.js on load/save; this command runs the same pure rules on
 * the current in-memory model.
 */
const { validate } = require('./rules')

function esc (s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function runValidation () {
  // 'Model' also covers relationships (Relationship does not extend UMLModelElement).
  const elements = app.repository.getInstancesOf(['Model'])
  const results = validate(elements)
  if (results.length === 0) {
    app.dialogs.showInfoDialog('Knowhere validation: no issue found.')
    return results
  }
  const rows = results.map((r, i) =>
    `<tr style="vertical-align:top"><td>${r.severity}</td><td>${esc(r.ruleId)}</td><td>${esc(r.activity ? r.activity.name : '')}</td>` +
    `<td><a href="#" data-kh="${i}">${esc(r.elem.name || r.elem.getClassName())}</a><br><small>${esc(r.id)}</small></td>` +
    `<td>${esc(r.message)}${r.detail ? `<br><i>${esc(r.detail)}</i>` : ''}</td></tr>`).join('')
  const head = '<tr><th>Severity</th><th>Code</th><th>Activity</th><th>Element / id</th><th>Explanation</th></tr>'
  const template = `<div class="dialog modal kh-validation" data-title="Knowhere validation — ${results.length} issue(s)">
    <div class="dialog-body" style="width:900px;max-height:70vh;overflow:auto">
      <table style="width:100%;border-collapse:collapse">${head}${rows}</table></div>
    <div class="dialog-footer"><button class="k-button dialog-button primary" data-button-id="ok">Close</button></div></div>`
  app.dialogs.showModalDialogUsingTemplate(template, true)
  const root = document.querySelector('.kh-validation.instance')
  if (root) {
    root.addEventListener('click', e => {
      const a = e.target.closest('a[data-kh]')
      if (!a) return
      e.preventDefault()
      app.modelExplorer.select(results[Number(a.getAttribute('data-kh'))].elem, true)
    })
  }
  return results
}

module.exports = { runValidation }
