/*
 * Build the MVP acceptance architecture (StarUML renderer).
 *
 * Uses exactly the same code paths as the Toolbox and the property dialog
 * (lib/create.js, lib/properties.js). After running it, save the project and
 * inspect the .mdj with tools/mdj-inspect.js.
 */
const defs = require('./definitions')
const create = require('./create')
const props = require('./properties')

const ELEMENTS = [
  // key, concept, name, x, y, properties
  ['customer', 'human', 'Customer', 40, 60, {}],
  ['agent', 'agent', 'SupportAgent', 260, 60, {
    mission: 'Answer customer support requests using product documentation and CRM data, and decide when to escalate.',
    creativity: 'low'
  }],
  ['model', 'model', 'ReasoningModel', 560, 40, { capabilities: 'text,reasoning,tool-calling' }],
  ['tool', 'tool', 'CRMLookup', 260, 300, { capability: 'Look up customer records and order history in the CRM.' }],
  ['mcp', 'mcp-server', 'CRMGateway', 40, 300, {}],
  ['memory', 'memory', 'ConversationMemory', 560, 200, { scope: 'session', persistence: 'persistent' }],
  ['kb', 'knowledge-base', 'ProductDocs', 560, 360, { contentScope: 'Official product documentation and support procedures.' }],
  ['store', 'data-store', 'SupportStore', 860, 280, { dataScope: 'Conversation history and documentation embeddings.' }],
  ['guardrail', 'guardrail', 'PIIFilter', 260, 480, { controlObjective: 'Prevent personal data from being sent to services outside the organisation.' }]
]

function buildAcceptanceExample () {
  const project = app.project.getProject()
  const pkg = app.factory.createModel({ id: 'UMLPackage', parent: project, modelInitializer: m => { m.name = 'KnowhereAcceptance' } })
  const diagram = app.factory.createDiagram({ id: 'UMLComponentDiagram', parent: pkg, diagramInitializer: d => { d.name = 'Support Architecture' } })
  const v = {}

  for (const [key, conceptId, name, x, y, values] of ELEMENTS) {
    const view = create.createElement({ knowhere: conceptId, diagram, x1: x, y1: y, x2: x + 180, y2: y + 80 })
    app.engine.setProperty(view.model, 'name', name)
    const concept = defs.conceptById(conceptId)
    for (const p of concept.properties) {
      if (values[p.name] !== undefined) props.setProperty(view.model, p, values[p.name])
    }
    v[key] = view
  }

  const link = (kind, tail, head) => create.createRelation({
    knowhereRelation: kind, diagram,
    tailView: v[tail], headView: v[head], tailModel: v[tail].model, headModel: v[head].model,
    x1: v[tail].left, y1: v[tail].top, x2: v[head].left, y2: v[head].top
  })
  link('provides-tool', 'mcp', 'tool')
  link('requires-tool', 'agent', 'tool')
  link('uses', 'agent', 'model')
  link('uses', 'agent', 'memory')
  link('uses', 'agent', 'kb')
  link('uses', 'memory', 'store')
  link('uses', 'kb', 'store')

  // Policy created from the SupportAgent element context: constrainedElements = [SupportAgent] (SB-2).
  const res = create.createPolicy({ owner: v.agent.model, diagram, fromElementContext: true, x1: 40, y1: 480 })
  const policyView = res instanceof type.View ? res : null
  const policy = policyView ? res.model : res
  app.engine.setProperty(policy, 'name', 'NoExternalPII')
  const policyDef = defs.conceptById('policy')
  props.setProperty(policy, policyDef.properties.find(p => p.name === 'specification'),
    'Personal data MUST NOT be transmitted to a service outside the organisation.')
  props.setProperty(policy, policyDef.properties.find(p => p.name === 'category'), 'privacy')
  props.setProperty(policy, policyDef.properties.find(p => p.name === 'verification'),
    'Review outbound calls of SupportAgent; test with synthetic personal data.')
  if (policyView) {
    v.policy = policyView
    link('enforces', 'guardrail', 'policy')
  } else {
    // The Policy could not be shown on this diagram: keep the semantics in the model.
    create.createRelationModelOnly('enforces', v.guardrail.model, policy)
    console.warn('[Knowhere] Policy has no view on the diagram; «enforces» created in the model only.')
  }

  app.diagrams.setCurrentDiagram(diagram)
  app.dialogs.showInfoDialog('Knowhere acceptance example created in package "KnowhereAcceptance". Save the project, then run tools/mdj-inspect.js on the .mdj file.')
  return pkg
}

module.exports = { buildAcceptanceExample }
