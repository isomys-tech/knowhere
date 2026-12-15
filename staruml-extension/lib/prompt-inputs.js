/*
 * Explicit Prompt inputs (PR-004). Pure model interpretation, shared by
 * StarUML validation and .mdj inspection.
 */
const { PROMPT_INPUTS_TAG } = require('./definitions')
const mu = require('./model-utils')

const TYPES = ['String', 'Integer', 'Boolean']
const NAME = /^[A-Za-z_][A-Za-z0-9_]*$/

function isPrompt (element) {
  return mu.typeName(element) === 'UMLArtifact' && mu.conceptOf(element)?.id === 'prompt'
}

function isBooleanTagOf (tag, prompt) {
  return mu.typeName(tag) === 'Tag' && tag._parent === prompt && tag.kind === 'boolean'
}

function marker (prompt) {
  const tags = (prompt.tags || []).filter(tag => tag.name === PROMPT_INPUTS_TAG)
  if (tags.length === 0) return { valid: true, active: false, optedIn: false }
  const [tag] = tags
  const valid = tags.length === 1 && isBooleanTagOf(tag, prompt) &&
    (tag.checked === undefined || typeof tag.checked === 'boolean')
  const optedIn = tags.some(tag => isBooleanTagOf(tag, prompt) && tag.checked === true)
  return { valid, active: valid && optedIn, optedIn }
}

function declaresInputs (element) {
  return isPrompt(element) && marker(element).active
}

function inspectInputs (prompt) {
  const state = marker(prompt)
  const parameters = []
  const problems = []
  const names = new Set()
  const ids = new Set()
  if (!state.active) return { parameters, problems }
  const attributes = prompt.attributes ?? []
  if (!Array.isArray(attributes)) return { parameters, problems: ['attributes must be a UML containment array'] }
  for (const attribute of attributes) {
    if (mu.typeName(attribute) !== 'UMLAttribute' || attribute._parent !== prompt) {
      problems.push(`invalid directly owned UMLAttribute (${attribute?._id || attribute?.$ref || 'unknown id'})`)
      continue
    }
    const { _id: id, name, type, multiplicity } = attribute
    const location = name ? `${name} (${id || 'missing id'})` : (id || 'unnamed input')
    if (mu.isBlank(id)) problems.push(`${location}: missing input id`)
    else if (ids.has(id)) problems.push(`${location}: duplicate input id`)
    ids.add(id)
    if (typeof name !== 'string' || !NAME.test(name)) problems.push(`${location}: invalid input name`)
    if (names.has(name)) problems.push(`${location}: duplicate input name`)
    names.add(name)
    // A type is a reference to a model element with its own owner. In a
    // parsed .mdj, an inline object in the type field cannot be that element.
    const typeNamespace = type?._parent?.ownedElements
    const validType = mu.typeName(type) === 'UMLPrimitiveType' && !mu.isBlank(type._id) &&
      Array.isArray(typeNamespace) && typeNamespace.includes(type) && TYPES.includes(type.name)
    if (!validType) problems.push(`${location}: type must reference String, Integer, or Boolean`)
    let required = null
    if ([undefined, '', '1', '1..1'].includes(multiplicity)) required = true
    if (multiplicity === '0..1') required = false
    if (required === null) problems.push(`${location}: multiplicity must be 1 or 0..1`)
    parameters.push({ id, name: name ?? null, type: validType ? type.name.toLowerCase() : null, required })
  }
  return { parameters, problems }
}

module.exports = { TYPES, NAME, isPrompt, marker, declaresInputs, inspectInputs }
