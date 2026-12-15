/*
 * Knowhere StarUML extension — entry point.
 *
 * No semantics are defined here: everything is driven by lib/definitions.js,
 * itself derived from /specs.
 */
const create = require('./lib/create')
const properties = require('./lib/properties')
const editPromptInputs = require('./lib/edit-prompt-inputs')
const { runValidation } = require('./lib/validate-command')
const { runSelfTest } = require('./lib/selftest')
const { buildAcceptanceExample } = require('./lib/acceptance')
const partition = require('./lib/partition')
const outputTemplate = require('./lib/output-template')
const stereotypeGuard = require('./lib/stereotype-guard')
const viewPresentation = require('./lib/view-presentation')

function report (name, e) {
  console.error(`[Knowhere] ${name} failed`, e)
  app.dialogs.showErrorDialog(`Knowhere — ${name} failed: ${e && e.message}`)
}

function guard (name, fn) {
  return function (options) {
    try {
      const result = fn(options)
      if (result && typeof result.then === 'function') return result.catch(e => report(name, e))
      return result
    } catch (e) {
      report(name, e)
      return null
    }
  }
}

function init () {
  app.commands.register('knowhere:create-element', guard('create element', create.createElement), 'Knowhere: Create Element')
  app.commands.register('knowhere:create-relation', guard('create relation', create.createRelation), 'Knowhere: Create Relation')
  app.commands.register('knowhere:add-policy', guard('add policy', create.addPolicyToSelection), 'Knowhere: Add Policy to Selected Element')
  app.commands.register('knowhere:set-policy-scope', guard('set policy scope', create.setPolicyScopeFromSelection), 'Knowhere: Set Policy Scope from Selection')
  app.commands.register('knowhere:edit-properties', guard('edit properties', properties.editSelected), 'Knowhere: Edit Knowhere Properties')
  app.commands.register('knowhere:add-prompt-parameter', guard('add prompt parameter', editPromptInputs.addSelected), 'Knowhere: Add Prompt Parameter')
  app.commands.register('knowhere:set-partition-element', guard('set partition element', partition.setPartitionElement), 'Knowhere: Set Partition Element')
  app.commands.register('knowhere:set-output-template', guard('set output template', outputTemplate.setOutputTemplateCommand), 'Knowhere: Set Output Template')
  app.commands.register('knowhere:clear-output-template', guard('clear output template', outputTemplate.clearOutputTemplateCommand), 'Knowhere: Clear Output Template')
  app.commands.register('knowhere:declare-language-version', guard('declare language version', require('./lib/profile').declareLanguageVersion), 'Knowhere: Declare Language Version')
  app.commands.register('knowhere:update-profile', guard('update Knowhere profile', require('./lib/profile').updateKnowhereProfile), 'Knowhere: Update Knowhere Profile')
  app.commands.register('knowhere:validate', guard('validate', runValidation), 'Knowhere: Validate Model')
  app.commands.register('knowhere:self-test', guard('self-test', runSelfTest), 'Knowhere: Run Self-Test')
  app.commands.register('knowhere:build-acceptance', guard('build acceptance example', buildAcceptanceExample), 'Knowhere: Build Acceptance Example')
  stereotypeGuard.install()
  viewPresentation.install(type)
  console.log('[Knowhere] extension loaded')
}

exports.init = init
