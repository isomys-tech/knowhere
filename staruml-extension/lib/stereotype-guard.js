/*
 * Keep the Knowhere stereotype when an element is renamed through StarUML's
 * QuickEdit (StarUML renderer).
 *
 * StarUML's QuickEdit edits a "<< stereotype >> name" expression
 * (command 'uml:set-name-expression'). When the typed text has no
 * "<<...>>", StarUML sets stereotype = null (handleNameExpression), which
 * silently removes the Knowhere identity. This guard snapshots the selected
 * Knowhere elements before that command and restores the profile stereotype
 * reference if it was removed or replaced by the same name as plain text.
 * An explicitly typed different stereotype is respected.
 */
const mu = require('./model-utils')
const profile = require('./profile')

const GUARDED_COMMANDS = new Set(['uml:set-name-expression'])

function install () {
  app.commands.on('beforeExecuteCommand', id => {
    if (!GUARDED_COMMANDS.has(id)) return
    const snapshot = app.selections.getSelectedModels()
      .map(model => ({ model, name: mu.knowhereStereotypeName(model) }))
      .filter(s => s.name)
    if (snapshot.length === 0) return
    // The command runs synchronously right after this event.
    Promise.resolve().then(() => {
      for (const { model, name } of snapshot) {
        const current = model.stereotype
        const lost = !current || (typeof current === 'string' && (current.trim() === '' || current.trim() === name))
        if (lost) {
          app.engine.setProperty(model, 'stereotype', profile.stereotype(name))
          console.log(`[Knowhere] restored «${name}» on ${model.name}`)
        }
      }
    }).catch(e => console.error('[Knowhere] stereotype guard failed', e))
  })
}

module.exports = { install }
