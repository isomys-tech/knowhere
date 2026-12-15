/*
 * Knowhere implementation registry.
 *
 * This table is DERIVED from /specs, which remains the canonical Source of
 * Truth. Every entry cites the specification file it implements, and
 * tests/spec-sync.test.js checks that identifiers, stereotypes and enum/set
 * values still appear in the cited file.
 *
 * Pure module: no StarUML dependency (usable in the renderer, in the main
 * process rules and in Node tests).
 */

const PROFILE_NAME = 'Knowhere'

// Knowhere LANGUAGE version (the semantic contract of /specs), declared by the
// Knowhere profile of a model (specs/00-specification-generale §14, VR-001).
// Distinct from the extension version (package.json) and the StarUML version.
// Provisional value pending Guardian confirmation (VR-003).
const LEGACY_LANGUAGE_VERSION = '0.1.0-alpha'
const LANGUAGE_VERSION = '0.1.0-alpha.2'
const SUPPORTED_LANGUAGE_VERSIONS = [LEGACY_LANGUAGE_VERSION, LANGUAGE_VERSION]
const LANGUAGE_VERSION_TAG = 'languageVersion'

// Expected deliverable of a UML Action: a Tag of kind 'reference' to a
// «Template» (specs/45-mappings-uml/workflow.md §5.1, WF-009).
const OUTPUT_TEMPLATE_TAG = 'outputTemplate'
const PROMPT_INPUTS_TAG = 'declaresInputs'
// Section headings of a «Template» documentation (specs/30-artifacts/template.md, TE-003).
const TEMPLATE_SECTIONS = ['## Template', '## Placeholders']

// Property types: 'string' (TK_STRING), 'enum' (TK_ENUM, single value),
// 'set' (TK_STRING, canonical comma-separated list, see lib/capabilities.js).
// 'boolean' properties use the native Tag.checked value (TK_BOOLEAN).
// 'uml' properties are carried by a native UML attribute, not by a Tag.
const CONCEPTS = [
  {
    id: 'agent', label: 'Agent', stereotype: 'Agent', metaclass: 'UMLComponent',
    spec: 'specs/20-composants/agent.md', rules: { metaclass: 'AG-V001', name: 'AG-V002' },
    properties: [
      { name: 'mission', type: 'string', required: true, multiline: true, rule: 'AG-V003' },
      { name: 'behavior', type: 'string', multiline: true },
      { name: 'creativity', type: 'enum', values: ['low', 'medium', 'high'], rule: 'AG-V005' }
    ]
  },
  {
    id: 'model', label: 'Model', stereotype: 'Model', metaclass: 'UMLComponent',
    spec: 'specs/20-composants/model.md', rules: { metaclass: 'MO-V001', name: 'MO-V002' },
    properties: [
      {
        name: 'capabilities', type: 'set', rule: 'MO-V004',
        values: ['text', 'vision', 'audio', 'reasoning', 'structured-output', 'tool-calling',
          'embedding', 'image-generation', 'video-generation']
      },
      { name: 'requirements', type: 'string', multiline: true },
      { name: 'provider', type: 'string' },
      { name: 'modelId', type: 'string' }
    ]
  },
  {
    id: 'tool', label: 'Tool', stereotype: 'Tool', metaclass: 'UMLInterface',
    spec: 'specs/20-composants/tool.md', rules: { metaclass: 'TO-V001', name: 'TO-V002' },
    properties: [
      { name: 'capability', type: 'string', required: true, multiline: true, rule: 'TO-V003' }
    ]
  },
  {
    id: 'memory', label: 'Memory', stereotype: 'Memory', metaclass: 'UMLComponent',
    spec: 'specs/20-composants/memory.md', rules: { metaclass: 'ME-V001', name: 'ME-V002' },
    properties: [
      { name: 'scope', type: 'enum', values: ['session', 'agent', 'shared'], rule: 'ME-V003' },
      { name: 'persistence', type: 'enum', values: ['transient', 'persistent'], rule: 'ME-V004' }
    ]
  },
  {
    id: 'knowledge-base', label: 'Knowledge Base', stereotype: 'KnowledgeBase', metaclass: 'UMLComponent',
    spec: 'specs/20-composants/knowledge-base.md', rules: { metaclass: 'KB-V001', name: 'KB-V002' },
    properties: [
      { name: 'contentScope', type: 'string', required: true, multiline: true, rule: 'KB-V003' }
    ]
  },
  {
    id: 'data-store', label: 'Data Store', stereotype: 'DataStore', metaclass: 'UMLComponent',
    spec: 'specs/20-composants/data-store.md', rules: { metaclass: 'DS-V001' },
    properties: [
      { name: 'dataScope', type: 'string', required: true, multiline: true, rule: 'DS-V002' }
    ]
  },
  {
    id: 'guardrail', label: 'Guardrail', stereotype: 'Guardrail', metaclass: 'UMLComponent',
    spec: 'specs/20-composants/guardrail.md', rules: { metaclass: 'GR-V001', name: 'GR-V002' },
    properties: [
      { name: 'controlObjective', type: 'string', required: true, multiline: true, rule: 'GR-V003' }
    ]
  },
  {
    id: 'router', label: 'Router', stereotype: 'Router', metaclass: 'UMLComponent',
    spec: 'specs/20-composants/router.md', rules: { metaclass: 'RO-V001' },
    properties: [
      { name: 'mission', type: 'string', required: true, multiline: true, rule: 'RO-V002' }
    ]
  },
  {
    id: 'orchestrator', label: 'Orchestrator', stereotype: 'Orchestrator', metaclass: 'UMLComponent',
    spec: 'specs/20-composants/orchestrator.md', rules: { metaclass: 'OR-V001' },
    properties: [
      { name: 'mission', type: 'string', required: true, multiline: true, rule: 'OR-V002' }
    ]
  },
  {
    id: 'mcp-server', label: 'MCP Server', stereotype: 'MCPServer', metaclass: 'UMLComponent',
    spec: 'specs/20-composants/mcp-server.md', rules: { metaclass: 'MCP-V001', name: 'MCP-V002' },
    properties: []
  },
  {
    id: 'external-system', label: 'External System', stereotype: 'ExternalSystem', metaclass: 'UMLComponent',
    spec: 'specs/20-composants/external-system.md', rules: { metaclass: 'ES-V001', name: 'ES-V002' },
    properties: []
  },
  {
    id: 'human', label: 'Human', stereotype: 'Human', metaclass: 'UMLActor',
    spec: 'specs/25-acteurs/human.md', rules: { metaclass: 'HU-V001', name: 'HU-V002' },
    properties: []
  },
  {
    id: 'prompt', label: 'Prompt', stereotype: 'Prompt', metaclass: 'UMLArtifact',
    spec: 'specs/30-artifacts/prompt.md', rules: { metaclass: 'PR-V001' },
    properties: [
      { name: 'intent', type: 'string', required: true, multiline: true, rule: 'PR-V002' },
      { name: PROMPT_INPUTS_TAG, type: 'boolean', rule: 'PR-V003' }
    ]
  },
  {
    id: 'template', label: 'Template', stereotype: 'Template', metaclass: 'UMLArtifact',
    spec: 'specs/30-artifacts/template.md', rules: { metaclass: 'TE-V001', name: 'TE-V002' },
    properties: [
      // The output contract is the UML documentation: '## Template' then '## Placeholders' (TE-003).
      { name: 'documentation', type: 'uml', required: true, multiline: true, rows: 12, rule: 'TE-V003' }
    ]
  },
  {
    id: 'policy', label: 'Policy', stereotype: 'Policy', metaclass: 'UMLConstraint',
    spec: 'specs/35-regles/policy.md', rules: { metaclass: 'PO-V001', name: 'CO-V002', scope: 'CO-V004' },
    properties: [
      // The rule itself is UML Constraint.specification (PO-002, CO-003).
      { name: 'specification', type: 'uml', required: true, multiline: true, rule: 'PO-V002' },
      {
        name: 'category', type: 'enum', rule: 'CO-V003', spec: 'specs/65-contraintes/constraints.md',
        values: ['security', 'privacy', 'safety', 'compliance', 'data', 'performance',
          'availability', 'cost', 'business', 'other']
      },
      { name: 'verification', type: 'string', multiline: true, spec: 'specs/65-contraintes/constraints.md' }
    ]
  },
  {
    id: 'runtime', label: 'Runtime', stereotype: 'Runtime', metaclass: 'UMLNode',
    spec: 'specs/40-deploiement/runtime.md', rules: { metaclass: 'RU-V001', name: 'RU-V002' },
    properties: [
      { name: 'requirements', type: 'string', multiline: true }
    ]
  },
  {
    id: 'environment', label: 'Environment', stereotype: 'Environment', metaclass: 'UMLPackage',
    spec: 'specs/40-deploiement/environment.md', rules: { metaclass: 'EN-V001' },
    properties: [
      { name: 'kind', type: 'enum', values: ['development', 'test', 'staging', 'production', 'other'], rule: 'EN-V002' }
    ]
  }
]

// Relationship stereotypes (UML::Dependency + stereotype), specs/60-relations/relations.md.
const RELATIONS = [
  { id: 'uses', stereotype: 'uses', metaclass: 'UMLDependency', decision: 'RE-002' },
  { id: 'enforces', stereotype: 'enforces', metaclass: 'UMLDependency', decision: 'RE-005' }
]

function conceptById (id) {
  return CONCEPTS.find(c => c.id === id) || null
}

function conceptByStereotype (name) {
  return CONCEPTS.find(c => c.stereotype === name) || null
}

function relationByStereotype (name) {
  return RELATIONS.find(r => r.stereotype === name) || null
}

module.exports = { PROFILE_NAME, LANGUAGE_VERSION, LEGACY_LANGUAGE_VERSION, SUPPORTED_LANGUAGE_VERSIONS, LANGUAGE_VERSION_TAG, OUTPUT_TEMPLATE_TAG, PROMPT_INPUTS_TAG, TEMPLATE_SECTIONS, CONCEPTS, RELATIONS, conceptById, conceptByStereotype, relationByStereotype }
