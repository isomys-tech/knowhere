/*
 * Load a StarUML .mdj (JSON) file into plain objects:
 * - every object with an _id is indexed;
 * - {"$ref": id} values are replaced by the referenced object;
 * - _parent becomes the parent object.
 * Pure Node, no dependency.
 */
const fs = require('fs')

function isRef (v) {
  return v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 1 && typeof v.$ref === 'string'
}

// Collect every object/array of the containment tree (before resolution,
// so that reference cycles are never followed).
function collect (node, nodes) {
  if (!node || typeof node !== 'object' || isRef(node)) return
  nodes.push(node)
  for (const k of Object.keys(node)) collect(node[k], nodes)
}

function loadJson (data) {
  const root = typeof data === 'string' ? JSON.parse(data) : data
  const nodes = []
  collect(root, nodes)
  const byId = new Map()
  for (const n of nodes) if (!Array.isArray(n) && n._id) byId.set(n._id, n)
  for (const n of nodes) {
    for (const k of Object.keys(n)) {
      if (isRef(n[k])) n[k] = byId.get(n[k].$ref) || n[k]
    }
  }
  const elements = [...byId.values()].filter(e => typeof e._type === 'string')
  return { root, byId, elements }
}

function loadFile (file) {
  return loadJson(fs.readFileSync(file, 'utf8'))
}

module.exports = { loadJson, loadFile }
