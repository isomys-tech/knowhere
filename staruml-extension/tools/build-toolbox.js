#!/usr/bin/env node
/*
 * Generate toolbox/toolbox.json from lib/definitions.js.
 *
 *   node tools/build-toolbox.js           # write
 *   node tools/build-toolbox.js --check   # exit 1 if the committed file is stale
 */
const fs = require('fs')
const path = require('path')
const defs = require('../lib/definitions')

const OUT = path.join(__dirname, '..', 'toolbox', 'toolbox.json')

const STRUCTURE = ['UMLComponentDiagram', 'UMLClassDiagram']

function elementItem (id) {
  const c = defs.conceptById(id)
  return {
    label: c.label,
    id: 'knowhere-' + c.id,
    icon: 'icon-' + c.metaclass,
    rubberband: 'rect',
    command: 'knowhere:create-element',
    'command-arg': { knowhere: c.id }
  }
}

function relationItem (kind, label, icon) {
  return {
    label,
    id: 'knowhere-rel-' + kind,
    icon,
    rubberband: 'line',
    command: 'knowhere:create-relation',
    'command-arg': { knowhereRelation: kind }
  }
}

function build () {
  return [
    {
      label: 'Knowhere — Elements',
      id: 'knowhere-elements',
      'diagram-types': STRUCTURE,
      items: ['agent', 'model', 'tool', 'memory', 'knowledge-base', 'data-store', 'guardrail',
        'router', 'orchestrator', 'mcp-server', 'external-system', 'prompt', 'template'].map(elementItem)
    },
    {
      label: 'Knowhere — Relations',
      id: 'knowhere-relations',
      'diagram-types': [...STRUCTURE, 'UMLDeploymentDiagram'],
      items: [
        relationItem('uses', 'Uses «uses»', 'icon-UMLDependency'),
        relationItem('requires-tool', 'Requires Tool', 'icon-UMLDependency'),
        relationItem('provides-tool', 'Provides Tool', 'icon-UMLInterfaceRealization'),
        relationItem('enforces', 'Enforces «enforces»', 'icon-UMLDependency')
      ]
    },
    {
      label: 'Knowhere — Rules',
      id: 'knowhere-rules',
      'diagram-types': [...STRUCTURE, 'UMLDeploymentDiagram', 'UMLUseCaseDiagram'],
      items: [elementItem('policy')]
    },
    {
      label: 'Knowhere — Deployment',
      id: 'knowhere-deployment',
      'diagram-types': ['UMLDeploymentDiagram'],
      items: ['runtime', 'environment'].map(elementItem)
    },
    {
      label: 'Knowhere — Actors',
      id: 'knowhere-actors',
      'diagram-types': ['UMLUseCaseDiagram', ...STRUCTURE],
      items: [elementItem('human')]
    }
  ]
}

function render () {
  return JSON.stringify(build(), null, 2) + '\n'
}

if (require.main === module) {
  const text = render()
  if (process.argv.includes('--check')) {
    const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : ''
    if (current !== text) {
      console.error('toolbox/toolbox.json is stale: run node tools/build-toolbox.js')
      process.exit(1)
    }
    console.log('toolbox up to date')
  } else {
    fs.writeFileSync(OUT, text)
    console.log('wrote', path.relative(process.cwd(), OUT))
  }
}

module.exports = { build, render, OUT }
