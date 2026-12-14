/*
 * Canonical encoding of set-valued Knowhere properties (Guardian decision SB-6).
 *
 *   Model.capabilities  ->  TK_STRING Tag, e.g. "text,reasoning,tool-calling"
 *
 * - approved vocabulary values only;
 * - no whitespace, no duplicates;
 * - ordered according to the canonical vocabulary;
 * - empty string means the optional property is absent.
 *
 * Pure module.
 */

const SEPARATOR = ','

// Parse a stored value. Returns { values, unknown, canonical } where
// `canonical` tells whether `raw` is already in canonical form.
function parse (raw, vocabulary) {
  const text = typeof raw === 'string' ? raw : ''
  const items = text === '' ? [] : text.split(SEPARATOR).map(s => s.trim())
  const unknown = items.filter(v => !vocabulary.includes(v))
  const values = vocabulary.filter(v => items.includes(v))
  return { values, unknown, canonical: unknown.length === 0 && serialize(values, vocabulary) === text }
}

// Serialize a selection into the canonical string.
function serialize (selected, vocabulary) {
  return vocabulary.filter(v => selected.includes(v)).join(SEPARATOR)
}

module.exports = { SEPARATOR, parse, serialize }
