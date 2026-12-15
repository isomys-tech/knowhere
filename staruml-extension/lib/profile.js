/*
 * Knowhere UML profile management (StarUML renderer).
 *
 * The profile is imported once per project with app.project.importFromJson,
 * which keeps the deterministic ids of profiles/knowhere-profile.json
 * (app.project.importFromFile would replace them).
 */
const fs = require('fs')
const path = require('path')
const defs = require('./definitions')

const PROFILE_FILE = path.join(__dirname, '..', 'profiles', 'knowhere-profile.json')

function loadProfileJson () {
  return JSON.parse(fs.readFileSync(PROFILE_FILE, 'utf8'))
}

function findProfile () {
  const data = loadProfileJson()
  const byId = app.repository.get(data._id)
  if (byId) return byId
  const project = app.project.getProject()
  return (project.ownedElements || []).find(e => e instanceof type.UMLProfile && e.name === defs.PROFILE_NAME) || null
}

// Return the Knowhere profile, importing it if needed.
function ensureProfile () {
  let profile = findProfile()
  if (!profile) {
    profile = app.project.importFromJson(app.project.getProject(), loadProfileJson())
  }
  return profile
}

// Profile upgrade plan (pure). A project created with an older extension has
// a Knowhere profile without the stereotypes added since (e.g. «Template»).
// Returns the JSON fragments to import under the existing profile, in order
// (missing metaclass first, then the stereotype with its extension), or [] when
// nothing is missing. An element already present with the same deterministic
// id OR the same name is reused, never duplicated; the extension then targets
// the metaclass actually present.
function missingProfileElements (profileElem, profileJson, name) {
  const mu = require('./model-utils')
  const owned = (profileElem && profileElem.ownedElements) || []
  const present = (json, typeName) => owned.find(e => e._id === json._id || (mu.typeName(e) === typeName && e.name === json.name)) || null
  const stJson = (profileJson.ownedElements || []).find(e => e._type === 'UMLStereotype' && e.name === name)
  if (!stJson) throw new Error(`Knowhere profile definition has no stereotype «${name}»`)
  if (present(stJson, 'UMLStereotype')) return []
  const ext = stJson.ownedElements[0]
  const mcJson = profileJson.ownedElements.find(e => e._id === ext.target.$ref)
  const mc = present(mcJson, 'UMLMetaClass')
  const parentRef = { $ref: profileElem._id }
  const plan = []
  if (!mc) plan.push({ ...mcJson, _parent: parentRef })
  plan.push({
    ...stJson,
    _parent: parentRef,
    ownedElements: [{ ...ext, target: { $ref: mc ? mc._id : mcJson._id } }]
  })
  return plan
}

// Names of the stereotypes of the profile definition that an existing profile
// lacks (pure; same identity test as missingProfileElements).
function missingStereotypes (profileElem, profileJson) {
  return (profileJson.ownedElements || [])
    .filter(e => e._type === 'UMLStereotype')
    .filter(e => missingProfileElements(profileElem, profileJson, e.name).length > 0)
    .map(e => e.name)
}

// Import every missing stereotype into an existing project profile, one at a
// time, so that a metaclass imported for one is reused by the next.
// Idempotent; returns the names of the stereotypes added.
function upgradeProfile (profile) {
  const json = loadProfileJson()
  const added = missingStereotypes(profile, json)
  for (const name of added) {
    // importFromJson (SRC: project-manager) reads the fragment, inserts it in
    // parent.ownedElements and sets _parent; ids are kept.
    for (const fragment of missingProfileElements(profile, json, name)) app.project.importFromJson(profile, fragment)
  }
  return added
}

// Menu command: explicitly bring an older project's Knowhere profile up to
// date (never done on open: opening a model must not modify it).
function updateKnowhereProfile () {
  const profile = findProfile()
  if (!profile) {
    app.dialogs.showInfoDialog('This project has no Knowhere profile yet: it is created with your first Knowhere element.')
    return []
  }
  const added = upgradeProfile(profile)
  app.dialogs.showInfoDialog(added.length === 0
    ? 'The Knowhere profile of this project is up to date.'
    : `Knowhere profile updated: added ${added.map(n => '«' + n + '»').join(', ')}. Existing elements are unchanged.`)
  return added
}

// Return the UMLStereotype element named `name` in the Knowhere profile,
// bringing an older project's profile up to date when it is missing.
function stereotype (name) {
  const profile = ensureProfile()
  const find = () => (profile.ownedElements || []).find(e => e instanceof type.UMLStereotype && e.name === name)
  if (!find()) upgradeProfile(profile)
  const st = find()
  if (!st) throw new Error(`Knowhere profile has no stereotype «${name}»`)
  return st
}

// Menu command: explicitly declare that this model conforms to the Knowhere
// language version supported by this extension (VR-001). Never automatic: an
// older model is only versioned when its author asserts conformance.
function declareLanguageVersion () {
  const mu = require('./model-utils')
  const profile = findProfile()
  if (!profile) {
    app.dialogs.showInfoDialog('This project has no Knowhere profile yet: create a Knowhere element first.')
    return
  }
  const tags = (profile.tags || []).filter(tag => tag.name === defs.LANGUAGE_VERSION_TAG)
  if (tags.length > 1 || tags.some(tag => mu.typeName(tag) !== 'Tag' || tag.kind !== 'string')) {
    app.dialogs.showInfoDialog('Resolve duplicate or malformed languageVersion Tags on the Knowhere profile before declaring a version.')
    return
  }
  const current = mu.languageVersion(profile)
  if (current === defs.LANGUAGE_VERSION) {
    app.dialogs.showInfoDialog(`This model already declares Knowhere ${current}.`)
    return
  }
  // showConfirmDialog is synchronous and returns the button id (SRC: dialog-manager).
  const buttonId = app.dialogs.showConfirmDialog(
    `Declare that this model conforms to Knowhere language ${defs.LANGUAGE_VERSION}` +
    (current ? ` (currently ${current})` : ' (currently unversioned)') +
    '? Validate the model afterwards.')
  if (buttonId !== 'ok') return
  const [tag] = tags
  if (tag) {
    app.engine.setProperty(tag, 'value', defs.LANGUAGE_VERSION)
  } else {
    app.factory.createModel({
      id: 'Tag',
      parent: profile,
      field: 'tags',
      modelInitializer: t => {
        t.name = defs.LANGUAGE_VERSION_TAG
        t.kind = type.Tag.TK_STRING || 'string'
        t.value = defs.LANGUAGE_VERSION
      }
    })
  }
}

module.exports = { ensureProfile, findProfile, stereotype, missingProfileElements, missingStereotypes, upgradeProfile, updateKnowhereProfile, loadProfileJson, declareLanguageVersion }
