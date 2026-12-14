/*
 * Activity graph helpers for workflow validation (specs/45-mappings-uml/workflow.md §8).
 *
 * Pure module: works on live StarUML elements and on .mdj objects loaded by
 * tools/mdj-loader.js (resolved references, _parent objects).
 *
 * Indexes are cached in a context (WeakMaps keyed by model objects).
 * validate() creates a new context for every run. The StarUML Validation
 * panel (main process) reloads the saved .mdj before every run
 * (ipc "validate" -> loadFromFile), so its objects, and therefore the default
 * context entries, never outlive a model change.
 */
const mu = require('./model-utils')

const EDGE_TYPES = ['UMLControlFlow', 'UMLObjectFlow', 'UMLActivityInterrupt']
const ACTION_TYPES = ['UMLAction', 'UMLStructuredActivityNode', 'UMLExpansionRegion']

const isObj = x => !!x && typeof x === 'object'

function createContext () {
  return { graphs: new WeakMap(), views: new WeakMap() }
}
const DEFAULT_CONTEXT = createContext()

// A resolved model element (not a dangling {$ref}, a view or a diagram).
function isResolved (x) {
  const t = isObj(x) ? mu.typeName(x) : null
  return !!t && !/(View|Diagram)$/.test(t)
}

// The Activity that (transitively) owns `elem`, or null.
function activityOf (elem) {
  const seen = new Set()
  let p = isObj(elem) ? elem._parent : null
  while (isObj(p) && !seen.has(p)) {
    if (mu.typeName(p) === 'UMLActivity') return p
    seen.add(p)
    p = p._parent
  }
  return null
}

// Nodes, edges and groups of an Activity (including partitions, sub-groups and
// structured nodes), with the incoming / outgoing edges of each node id.
function graphOf (activity, ctx = DEFAULT_CONTEXT) {
  let g = ctx.graphs.get(activity)
  if (g) return g
  g = { nodes: [], edges: [], groups: [], incoming: new Map(), outgoing: new Map(), hasDiagram: null }
  const seen = new Set()
  const add = (list, x) => {
    if (!isObj(x) || !x._id || seen.has(x._id)) return false
    seen.add(x._id)
    list.push(x)
    return true
  }
  const visit = owner => {
    for (const n of owner.nodes || []) if (add(g.nodes, n)) visit(n)
    for (const e of owner.edges || []) add(g.edges, e)
    for (const grp of [...(owner.groups || []), ...(owner.subgroups || [])]) if (add(g.groups, grp)) visit(grp)
  }
  visit(activity)
  const push = (map, id, e) => { if (!map.has(id)) map.set(id, []); map.get(id).push(e) }
  // A flow with an unresolved end is reported by WF-V002 and counted nowhere.
  for (const e of g.edges) {
    if (!isResolved(e.source) || !isResolved(e.target)) continue
    push(g.outgoing, e.source._id, e)
    push(g.incoming, e.target._id, e)
  }
  ctx.graphs.set(activity, g)
  return g
}

// Edges with both ends resolved; [] for an element outside any Activity.
function incoming (node, ctx = DEFAULT_CONTEXT) {
  const a = activityOf(node)
  return a ? graphOf(a, ctx).incoming.get(node._id) || [] : []
}

function outgoing (node, ctx = DEFAULT_CONTEXT) {
  const a = activityOf(node)
  return a ? graphOf(a, ctx).outgoing.get(node._id) || [] : []
}

// Top of the containment chain (guarded against a corrupted _parent cycle).
// Origin of parallel branches: a ForkNode, or an Action with several
// outgoing control flows (UML implicit fork).
function isForkLike (n, ctx = DEFAULT_CONTEXT) {
  const t = mu.typeName(n)
  if (t === 'UMLForkNode') return true
  return ACTION_TYPES.includes(t) && outgoing(n, ctx).filter(e => mu.typeName(e) === 'UMLControlFlow').length >= 2
}

// Bounded backward walk used by WF-V011. Starting from `edge` (incoming to
// `self`), follows incoming flows upstream and records, for every origin node
// met (DecisionNodes, or fork-like nodes when `forks` is true), the outgoing
// flows of that node the walk came through. The walk never passes `self`
// again and visits each node once. When looking for DecisionNodes (Join
// check) it stops at fork-like nodes, which legitimately provide every
// branch; when looking for forks (Merge check) it continues past them, so
// nested forks are all recorded.
// Returns Map(nodeId -> { node, via: Set(edge) }).
function originsOf (edge, self, forks, ctx = DEFAULT_CONTEXT) {
  const found = new Map()
  const seen = new Set([self._id])
  const stack = [edge]
  while (stack.length > 0) {
    const e = stack.pop()
    const n = e.source
    const forkLike = isForkLike(n, ctx)
    if (forks ? forkLike : mu.typeName(n) === 'UMLDecisionNode') {
      if (!found.has(n._id)) found.set(n._id, { node: n, via: new Set() })
      found.get(n._id).via.add(e)
    }
    if (seen.has(n._id) || (forkLike && !forks)) continue
    seen.add(n._id)
    for (const i of incoming(n, ctx)) stack.push(i)
  }
  return found
}

// First pair of incoming flows of `node` (all of them, or the given subset)
// whose upstream walks reach the same origin (a DecisionNode, or a fork-like
// node when `forks` is true) through two different outgoing flows, or null.
function divergentOrigin (node, forks, ctx = DEFAULT_CONTEXT, inc = incoming(node, ctx)) {
  if (inc.length < 2) return null
  const walks = inc.map(e => originsOf(e, node, forks, ctx))
  for (let i = 0; i < walks.length; i++) {
    for (let j = i + 1; j < walks.length; j++) {
      for (const [id, a] of walks[i]) {
        const b = walks[j].get(id)
        if (!b) continue
        for (const x of a.via) {
          for (const y of b.via) {
            if (x !== y) return { origin: a.node, first: x, second: y }
          }
        }
      }
    }
  }
  return null
}

function rootOf (elem) {
  const seen = new Set()
  let r = elem
  while (isObj(r) && isObj(r._parent) && !seen.has(r)) {
    seen.add(r)
    r = r._parent
  }
  return r
}

// Ids of the model elements shown by at least one view, in any diagram of the
// project. Walks the containment tree only (child._parent === owner).
function viewedIds (elem, ctx = DEFAULT_CONTEXT) {
  const root = rootOf(elem)
  let ids = ctx.views.get(root)
  if (ids) return ids
  ids = new Set()
  const seen = new Set()
  const walk = x => {
    if (seen.has(x)) return
    seen.add(x)
    if (/View$/.test(mu.typeName(x) || '') && isObj(x.model) && x.model._id) ids.add(x.model._id)
    for (const k of Object.keys(x)) {
      if (k === '_parent') continue
      const v = x[k]
      if (Array.isArray(v)) {
        for (const c of v) if (isObj(c) && c._parent === x) walk(c)
      } else if (isObj(v) && v._parent === x) {
        walk(v)
      }
    }
  }
  walk(root)
  ctx.views.set(root, ids)
  return ids
}

// An Activity is drawn when it owns an Activity Diagram or when one of its
// elements has a view. Undrawn Activities (pure models) are never reported.
function isDrawn (activity, ctx = DEFAULT_CONTEXT) {
  const g = graphOf(activity, ctx)
  if (g.hasDiagram === null) {
    const ids = viewedIds(activity, ctx)
    g.hasDiagram = (activity.ownedElements || []).some(d => mu.typeName(d) === 'UMLActivityDiagram') ||
      [...g.nodes, ...g.edges, ...g.groups].some(x => ids.has(x._id))
  }
  return g.hasDiagram
}

// An element of a drawn Activity that no view shows (deleted from the
// diagram with Edit > Delete, which keeps the model element).
function isHidden (elem, ctx = DEFAULT_CONTEXT) {
  const a = activityOf(elem)
  if (!a || !isDrawn(a, ctx)) return false
  return !viewedIds(elem, ctx).has(elem._id)
}

// Short readable label of a node or edge end.
function label (x) {
  if (!isObj(x)) return '?'
  if (x.name) return `"${x.name}"`
  return (mu.typeName(x) || '?').replace(/^UML/, '')
}

module.exports = {
  EDGE_TYPES, ACTION_TYPES, createContext, isResolved, activityOf, graphOf, incoming, outgoing, divergentOrigin, viewedIds, isDrawn, isHidden, label
}
