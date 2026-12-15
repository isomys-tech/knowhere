/*
 * Build synthetic .mdj JSON shaped like StarUML's serialization
 * (Project > UMLProfile + UMLModel, $ref references, tags, relations owned by
 * their source), for offline tests of rules and mdj-inspect.
 */
const { build: buildProfile } = require('../tools/build-profile')
const defs = require('../lib/definitions')

function makeModel () {
  let n = 0
  const nid = () => 'T' + (++n)
  const profile = buildProfile()
  const st = name => profile.ownedElements.find(e => e._type === 'UMLStereotype' && e.name === name)
  const project = { _type: 'Project', _id: 'PROJECT', name: 'Test', ownedElements: [] }
  profile._parent = { $ref: project._id }
  const model = { _type: 'UMLModel', _id: nid(), _parent: { $ref: project._id }, name: 'Model', ownedElements: [] }
  project.ownedElements.push(profile, model)

  const api = {
    project, model, profile,
    element (conceptId, name, values = {}, opts = {}) {
      const c = defs.conceptById(conceptId)
      const owner = opts.owner || model
      const e = { _type: opts.umlType || c.metaclass, _id: nid(), _parent: { $ref: owner._id }, name, stereotype: { $ref: st(c.stereotype)._id }, tags: [], ownedElements: [] }
      for (const p of c.properties) {
        if (p.type === 'uml') { e[p.name] = values[p.name] || ''; continue }
        if (p.type === 'boolean') {
          if (p.name in values) e.tags.push({ _type: 'Tag', _id: nid(), _parent: { $ref: e._id }, name: p.name, kind: 'boolean', checked: values[p.name] })
          continue
        }
        e.tags.push({ _type: 'Tag', _id: nid(), _parent: { $ref: e._id }, name: p.name, kind: p.type === 'enum' ? 'enum' : 'string', value: values[p.name] || '', ...(p.type === 'enum' ? { options: p.values.join('\n') } : {}) })
      }
      if (opts.constrained) e.constrainedElements = opts.constrained.map(x => ({ $ref: x._id }))
      ;(owner.ownedElements = owner.ownedElements || []).push(e)
      return e
    },
    relation (umlType, source, target, stereotypeName) {
      const r = { _type: umlType, _id: nid(), _parent: { $ref: source._id }, source: { $ref: source._id }, target: { $ref: target._id } }
      if (stereotypeName) r.stereotype = { $ref: st(stereotypeName)._id }
      source.ownedElements.push(r)
      return r
    },
    // StarUML-shaped interaction: owner > UMLInteraction (participants, messages);
    // roles are UMLAttributes of `roleOwner` (the Collaboration by default).
    interaction (owner, participants, messages, opts = {}) {
      let host = owner
      if (!host) {
        host = { _type: 'UMLCollaboration', _id: nid(), _parent: { $ref: model._id }, name: 'Collaboration', ownedElements: [], attributes: [] }
        model.ownedElements.push(host)
      }
      host.attributes = host.attributes || []
      const roleOwner = opts.roleOwner || host
      roleOwner.attributes = roleOwner.attributes || []
      const it = { _type: 'UMLInteraction', _id: nid(), _parent: { $ref: host._id }, name: 'Interaction', participants: [], messages: [] }
      ;(host.ownedElements = host.ownedElements || []).push(it)
      const lifelines = {}
      for (const [key, typeElem] of Object.entries(participants)) {
        const role = { _type: 'UMLAttribute', _id: nid(), _parent: { $ref: roleOwner._id }, name: 'Role_' + key }
        if (typeElem) role.type = { $ref: typeElem._id }
        roleOwner.attributes.push(role)
        const l = { _type: 'UMLLifeline', _id: nid(), _parent: { $ref: it._id }, name: key, represent: { $ref: role._id } }
        it.participants.push(l)
        lifelines[key] = l
      }
      for (const [from, to, name, extra] of messages) {
        it.messages.push({ _type: 'UMLMessage', _id: nid(), _parent: { $ref: it._id }, name, source: { $ref: lifelines[from]._id }, target: { $ref: lifelines[to]._id }, ...(extra || {}) })
      }
      return it
    },
    json () { return JSON.parse(JSON.stringify(project)) }
  }
  return api
}

// The MVP acceptance architecture, valid.
function acceptance () {
  const m = makeModel()
  m.element('human', 'Customer')
  const agent = m.element('agent', 'SupportAgent', { mission: 'Answer support requests.', creativity: 'low' })
  const model = m.element('model', 'ReasoningModel', { capabilities: 'text,reasoning,tool-calling' })
  const tool = m.element('tool', 'CRMLookup', { capability: 'Look up CRM records.' })
  const mcp = m.element('mcp-server', 'CRMGateway')
  const memory = m.element('memory', 'ConversationMemory', { scope: 'session', persistence: 'persistent' })
  const kb = m.element('knowledge-base', 'ProductDocs', { contentScope: 'Product documentation.' })
  const store = m.element('data-store', 'SupportStore', { dataScope: 'Conversations and embeddings.' })
  const guardrail = m.element('guardrail', 'PIIFilter', { controlObjective: 'Block personal data leaving the organisation.' })
  const policy = m.element('policy', 'NoExternalPII', { specification: 'Personal data MUST NOT leave the organisation.', category: 'privacy' }, { owner: agent, constrained: [agent] })
  m.relation('UMLInterfaceRealization', mcp, tool)
  m.relation('UMLDependency', agent, tool)
  m.relation('UMLDependency', agent, model, 'uses')
  m.relation('UMLDependency', agent, memory, 'uses')
  m.relation('UMLDependency', agent, kb, 'uses')
  m.relation('UMLDependency', memory, store, 'uses')
  m.relation('UMLDependency', kb, store, 'uses')
  m.relation('UMLDependency', guardrail, policy, 'enforces')
  return m
}

module.exports = { makeModel, acceptance }
