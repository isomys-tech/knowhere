/*
 * Read-only helpers over StarUML model elements.
 *
 * Pure module: works on live StarUML elements (renderer or main process) and
 * on plain objects loaded from a .mdj file with resolved references
 * (see tools/mdj-loader.js).
 */

const defs = require('./definitions')

// UML type name of an element ('UMLComponent', ...).
function typeName (elem) {
  if (!elem) return null
  if (elem._type) return elem._type
  if (typeof elem.getClassName === 'function') return elem.getClassName()
  return null
}

function isKnowhereProfile (elem) {
  return !!elem && typeName(elem) === 'UMLProfile' && elem.name === defs.PROFILE_NAME
}

// Stereotype applied through a reference to a UMLStereotype owned by the
// Knowhere profile. Returns the stereotype name, or null.
function knowhereStereotypeName (elem) {
  const st = elem && elem.stereotype
  if (st && typeof st === 'object' && typeName(st) === 'UMLStereotype' && isKnowhereProfile(st._parent)) {
    return st.name
  }
  return null
}

// Plain-string stereotype (legacy prototype or manual typing), or null.
function stringStereotype (elem) {
  return elem && typeof elem.stereotype === 'string' && elem.stereotype.length > 0 ? elem.stereotype : null
}

function conceptOf (elem) {
  const name = knowhereStereotypeName(elem)
  return name ? defs.conceptByStereotype(name) : null
}

function relationOf (elem) {
  const name = knowhereStereotypeName(elem)
  return name ? defs.relationByStereotype(name) : null
}

function findTag (elem, name) {
  const tags = (elem && elem.tags) || []
  return tags.find(t => t.name === name) || null
}

// Value of a Knowhere property. Absent Tag and empty string both mean
// "absent" (freedom by omission, MM-014). Returns '' when absent.
function propertyValue (elem, prop) {
  if (prop.type === 'uml') {
    const v = elem[prop.name]
    return typeof v === 'string' ? v : ''
  }
  const tag = findTag(elem, prop.name)
  if (!tag) return ''
  if (prop.type === 'boolean') return tag.kind === 'boolean' ? tag.checked === true : ''
  return typeof tag.value === 'string' ? tag.value : ''
}

function isBlank (s) {
  return typeof s !== 'string' || s.trim() === ''
}

// ActivityPartition responsibility (specs/45-mappings-uml/workflow.md, WF-004).
// Encoded as a Tag named 'represents' of kind 'reference' whose `reference`
// is the existing model element (serialized by StarUML as {"$ref": id}).
const REPRESENTS_TAG = 'represents'

function representsTag (partition) {
  return findTag(partition, REPRESENTS_TAG)
}

// Model element referenced by a Tag of kind 'reference', or null when the Tag
// is absent, of another kind, empty, dangling, or points to a view/diagram.
// Never resolved by name.
function tagReference (tag) {
  if (!tag || tag.kind !== 'reference') return null
  const ref = tag.reference
  if (!ref || typeof ref !== 'object' || ref.$ref || !typeName(ref)) return null
  if (/(View|Diagram)$/.test(typeName(ref))) return null
  return ref
}

// The represented element, or null when absent/invalid. Never resolved by name.
function representedElement (partition) {
  return tagReference(representsTag(partition))
}

// Expected deliverable of an Action (specs/45-mappings-uml/workflow.md §5.1,
// WF-009): Tags named 'outputTemplate' (cardinality 0..1).
function outputTemplateTags (elem) {
  return ((elem && elem.tags) || []).filter(t => t.name === defs.OUTPUT_TEMPLATE_TAG)
}

// The «Template» an Action must produce, or null when absent or invalid.
function outputTemplateOf (action) {
  const tags = outputTemplateTags(action)
  if (tags.length !== 1) return null
  const ref = tagReference(tags[0])
  const c = ref ? conceptOf(ref) : null
  return c && c.id === 'template' ? ref : null
}

// Activity called by an Action (specs/45-mappings-uml/workflow.md §5, WF-010,
// D-CALL-1): its subactivity, when its kind is opaque (absent) or callBehavior
// and it targets no operation. null otherwise (WF-V015 reports contradictions).
const CALL_BEHAVIOR_KINDS = ['', 'opaque', 'callBehavior']
function calledActivity (action) {
  const s = action && action.subactivity
  if (!s || typeof s !== 'object' || s.$ref || typeName(s) !== 'UMLActivity') return null
  if (action.target) return null
  return CALL_BEHAVIOR_KINDS.includes(action.kind || '') ? s : null
}

// Sections of a «Template» documentation (specs/30-artifacts/template.md,
// TE-003): exact heading lines '## Template' then '## Placeholders'.
// Returns { valid, template, placeholders, problems }.
function templateSections (doc) {
  const lines = typeof doc === 'string' ? doc.split(/\r?\n/) : []
  const [tHead, pHead] = defs.TEMPLATE_SECTIONS
  const at = head => lines.reduce((acc, l, i) => (l.trim() === head ? [...acc, i] : acc), [])
  const t = at(tHead)
  const p = at(pHead)
  const problems = []
  if (t.length !== 1) problems.push(t.length === 0 ? `missing "${tHead}"` : `"${tHead}" appears ${t.length} times`)
  if (p.length !== 1) problems.push(p.length === 0 ? `missing "${pHead}"` : `"${pHead}" appears ${p.length} times`)
  if (problems.length > 0) return { valid: false, template: null, placeholders: null, problems }
  if (t[0] > p[0]) return { valid: false, template: null, placeholders: null, problems: [`"${tHead}" must come before "${pHead}"`] }
  const template = lines.slice(t[0] + 1, p[0]).join('\n').trim()
  const placeholders = lines.slice(p[0] + 1).join('\n').trim()
  if (template === '') problems.push(`"${tHead}" section is empty`)
  return { valid: problems.length === 0, template, placeholders, problems }
}

// Knowhere language version declared by a Knowhere profile (VR-001), or null.
function languageVersion (profile) {
  if (!isKnowhereProfile(profile)) return null
  const tags = (profile.tags || []).filter(tag => tag.name === defs.LANGUAGE_VERSION_TAG)
  const [tag] = tags
  if (tags.length !== 1 || typeName(tag) !== 'Tag' || tag.kind !== 'string') return null
  return typeof tag.value === 'string' && tag.value.trim() !== '' ? tag.value.trim() : null
}

module.exports = {
  languageVersion,
  typeName, isKnowhereProfile, knowhereStereotypeName, stringStereotype,
  conceptOf, relationOf, findTag, propertyValue, isBlank,
  REPRESENTS_TAG, representsTag, representedElement,
  tagReference, outputTemplateTags, outputTemplateOf, templateSections, calledActivity
}
