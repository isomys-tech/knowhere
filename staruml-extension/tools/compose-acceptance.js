#!/usr/bin/env node
/*
 * Compose the alpha end-to-end acceptance model from the StarUML-saved
 * evidence files of each stage. All of them derive from the same acceptance
 * architecture, so they share the ids of the architectural elements.
 *
 *   node tools/compose-acceptance.js            # writes examples/acceptance/knowhere-acceptance.mdj
 *
 * Base: examples/workflows/support-workflow-represents.mdj
 *   (static architecture + Approver + interaction + workflow with represents)
 * Grafted:
 *   - SupportAgent's State Machine   from examples/state-machines/support-agent-lifecycle.mdj
 *   - Production Environment, its Runtimes, the Deployment Diagram and the
 *     three type-level Deployments   from examples/deployment/support-deployment.mdj
 * Then: the Knowhere profile declares the language version (VR-001) and the
 * generic behaviour names are made readable.
 *
 * The tool refuses id collisions and unresolved references. The result is
 * meant to be opened, validated and re-saved in StarUML.
 */
const fs = require('fs')
const path = require('path')
const defs = require('../lib/definitions')
const { build: buildProfile } = require('./build-profile')

const EX = path.join(__dirname, '..', '..', 'examples')
const read = rel => JSON.parse(fs.readFileSync(path.join(EX, rel), 'utf8'))
const OUT = path.join(EX, 'acceptance', 'knowhere-acceptance.mdj')

function ids (node, acc = new Map(), where = '') {
  if (Array.isArray(node)) { node.forEach(n => ids(n, acc, where)); return acc }
  if (!node || typeof node !== 'object') return acc
  if (node._id) {
    if (acc.has(node._id)) throw new Error(`duplicate id ${node._id} (${where})`)
    acc.set(node._id, node)
  }
  for (const [k, v] of Object.entries(node)) if (k !== '_parent') ids(v, acc, where)
  return acc
}

function refs (node, out = []) {
  if (Array.isArray(node)) { node.forEach(n => refs(n, out)); return out }
  if (!node || typeof node !== 'object') return out
  if (Object.keys(node).length === 1 && typeof node.$ref === 'string') { out.push(node.$ref); return out }
  for (const v of Object.values(node)) refs(v, out)
  return out
}

const pkgOf = model => model.ownedElements.find(e => e.name === 'KnowhereAcceptance')
const byName = (pkg, name) => pkg.ownedElements.find(e => e.name === name)

function compose () {
  const base = read('workflows/support-workflow-represents.mdj')
  const lifecycle = read('state-machines/support-agent-lifecycle.mdj')
  const deployment = read('deployment/support-deployment.mdj')
  const pkg = pkgOf(base)

  // State machine of SupportAgent.
  const agent = byName(pkg, 'SupportAgent')
  const lcAgent = byName(pkgOf(lifecycle), 'SupportAgent')
  if (agent._id !== lcAgent._id) throw new Error('SupportAgent ids differ between base and lifecycle')
  agent.ownedElements.push(...lcAgent.ownedElements.filter(e => e._type === 'UMLStateMachine'))

  // Deployment: Environment (+ Runtimes), Deployment Diagram, Deployments.
  const dPkg = pkgOf(deployment)
  pkg.ownedElements.push(...dPkg.ownedElements.filter(e => e._type === 'UMLDeploymentDiagram' || (e._type === 'UMLPackage' && e.name === 'Production')))
  for (const el of dPkg.ownedElements) {
    const deps = (el.ownedElements || []).filter(e => e._type === 'UMLDeployment')
    if (deps.length === 0) continue
    const target = pkg.ownedElements.find(e => e._id === el._id)
    if (!target) throw new Error(`deployment source ${el.name} missing from base`)
    target.ownedElements.push(...deps)
  }

  // Readable behaviour names (cosmetic, ids unchanged).
  const rename = (node, type, from, to) => {
    const all = ids(base)
    for (const e of all.values()) if (e._type === type && e.name === from) e.name = to
  }
  rename(base, 'UMLInteraction', 'Interaction1', 'AnswerQuestionScenario')
  rename(base, 'UMLCollaboration', 'Collaboration1', 'SupportScenarios')
  rename(base, 'UMLActivity', 'Activity1', 'SupportWorkflow')
  rename(base, 'UMLStateMachine', 'StateMachine1', 'SupportAgentLifecycle')
  rename(base, 'UMLDeploymentDiagram', 'DeploymentDiagram1', 'Production Deployment')

  // Language version on the Knowhere profile (VR-001), with the fixed tag id.
  const profile = base.ownedElements.find(e => e._type === 'UMLProfile' && e.name === defs.PROFILE_NAME)
  profile.tags = buildProfile().tags.map(t => ({ ...t }))

  // Integrity: unique ids, every reference resolves.
  const all = ids(base)
  const missing = refs(base).filter(r => !all.has(r))
  if (missing.length > 0) throw new Error(`unresolved references: ${[...new Set(missing)].slice(0, 5).join(', ')}`)
  return base
}

if (require.main === module) {
  const model = compose()
  fs.writeFileSync(OUT, JSON.stringify(model, null, '\t'))
  console.log('wrote', path.relative(process.cwd(), OUT))
}

module.exports = { compose, OUT }
