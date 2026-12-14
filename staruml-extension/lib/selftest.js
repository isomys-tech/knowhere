/*
 * In-app technical self-test (StarUML renderer).
 *
 * Executes the MVP-blocking StarUML experiments (S1, S2, S3, S11 setup, S12,
 * S13, V-001, plus element/relation/Policy creation) inside a temporary
 * package, writes the evidence to <extension>/.selftest-result.json, then
 * deletes the temporary package. Run it in a NEW, empty project.
 */
const fs = require('fs')
const path = require('path')
const defs = require('./definitions')
const mu = require('./model-utils')
const profile = require('./profile')
const create = require('./create')
const props = require('./properties')
const outputTemplate = require('./output-template')
const { validate } = require('./rules')

const RESULT_FILE = path.join(__dirname, '..', '.selftest-result.json')

async function runSelfTest () {
  const checks = []
  const record = (id, ok, detail) => checks.push({ id, status: ok === null ? 'INFO' : (ok ? 'PASS' : 'FAIL'), detail })
  const attempt = (id, fn) => {
    try { return fn() } catch (e) { record(id, false, 'exception: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); return null }
  }
  const project = app.project.getProject()
  let pkg = null

  try {
    // S2 — profile import is idempotent and keeps deterministic ids.
    attempt('S2', () => {
      const expectedId = profile.loadProfileJson()._id
      const p1 = profile.ensureProfile()
      const p2 = profile.ensureProfile()
      const count = project.ownedElements.filter(e => e instanceof type.UMLProfile && e.name === defs.PROFILE_NAME).length
      record('S2', p1 === p2 && count === 1 && p1._id === expectedId,
        { sameObject: p1 === p2, profilesNamedKnowhere: count, idKept: p1._id === expectedId, stereotypes: p1.ownedElements.filter(e => e instanceof type.UMLStereotype).length })
    })

    // Profile upgrade of an older project (no «Template» stereotype): the
    // missing stereotype is imported once, nothing is duplicated.
    attempt('profile-upgrade', () => {
      const p = profile.ensureProfile()
      const expected = profile.loadProfileJson().ownedElements.find(e => e._type === 'UMLStereotype' && e.name === 'Template')
      const old = p.ownedElements.find(e => e instanceof type.UMLStereotype && e.name === 'Template')
      // Never remove a stereotype that a real element of this project uses.
      if (old && app.repository.getInstancesOf(['UMLArtifact']).some(e => e.stereotype === old)) {
        record('profile-upgrade', null, 'skipped: this project already uses «Template» (run the self-test in a NEW, empty project)')
        return
      }
      if (old) app.engine.deleteElements([old], [])
      const removed = !p.ownedElements.some(e => e instanceof type.UMLStereotype && e.name === 'Template')
      // Same path as Tools > Knowhere > Update Knowhere Profile, applied twice.
      const added1 = profile.upgradeProfile(p)
      const added2 = profile.upgradeProfile(p)
      const s1 = profile.stereotype('Template')
      const s2 = profile.stereotype('Template')
      const templates = p.ownedElements.filter(e => e instanceof type.UMLStereotype && e.name === 'Template')
      const artifacts = p.ownedElements.filter(e => e instanceof type.UMLMetaClass && e.name === 'UMLArtifact')
      const ext = s1.ownedElements.find(e => e instanceof type.UMLExtension)
      record('profile-upgrade', removed && added1.join() === 'Template' && added2.length === 0 && s1 === s2 && templates.length === 1 && s1._id === expected._id && artifacts.length === 1 && !!ext && ext.target === artifacts[0],
        { removedFirst: removed, firstUpdateAdded: added1, secondUpdateAdded: added2, sameObject: s1 === s2, templateStereotypes: templates.length, idKept: s1._id === expected._id, artifactMetaclasses: artifacts.length, extensionTargetsExistingMetaclass: !!ext && ext.target === artifacts[0] })
    })

    pkg = app.factory.createModel({ id: 'UMLPackage', parent: project, modelInitializer: m => { m.name = 'KnowhereSelfTest' } })
    const cd = app.factory.createDiagram({ id: 'UMLComponentDiagram', parent: pkg, diagramInitializer: d => { d.name = 'SelfTest Components' } })
    const dd = app.factory.createDiagram({ id: 'UMLDeploymentDiagram', parent: pkg, diagramInitializer: d => { d.name = 'SelfTest Deployment' } })
    const views = {}
    let x = 40

    // Creation of every Knowhere element through the toolbox command.
    for (const c of defs.CONCEPTS) {
      if (c.id === 'policy') continue
      const onDeployment = c.id === 'runtime' || c.id === 'environment'
      attempt('create:' + c.id, () => {
        const v = create.createElement({ knowhere: c.id, diagram: onDeployment ? dd : cd, x1: x, y1: onDeployment ? 40 : (c.id === 'tool' ? 260 : 60), x2: x + 120, y2: (onDeployment ? 40 : 60) + 70 })
        x += 150
        const m = v && v.model
        views[c.id] = v
        record('create:' + c.id, !!m && mu.typeName(m) === c.metaclass && mu.knowhereStereotypeName(m) === c.stereotype,
          { type: m && mu.typeName(m), stereotype: m && mu.knowhereStereotypeName(m), tags: m ? m.tags.map(t => `${t.name}:${t.kind}`) : null })
      })
    }

    const agentView = views.agent
    const agent = agentView && agentView.model

    // S3 — stereotype is a reference to the profile stereotype and renders «Agent».
    attempt('S3', () => {
      record('S3', agent.stereotype instanceof type.UMLStereotype && mu.isKnowhereProfile(agent.stereotype._parent) && agent.getStereotypeString() === '«Agent»',
        { stereotypeString: agent.getStereotypeString(), refId: agent.stereotype._id, viewStereotypeDisplay: agentView.stereotypeDisplay })
    })

    // S13 — element + tags are created by one operation (indexed, one Undo).
    // Uses a dedicated element created immediately before the undo.
    attempt('S13', () => {
      const probe = create.createElement({ knowhere: 'agent', diagram: cd, x1: 40, y1: 600, x2: 160, y2: 670 }).model
      const id = probe._id
      const tagIds = probe.tags.map(t => t._id)
      const indexed = tagIds.every(t => !!app.repository.get(t))
      app.commands.execute('edit:undo')
      const goneAfterUndo = !app.repository.get(id) && tagIds.every(t => !app.repository.get(t))
      app.commands.execute('edit:redo')
      const back = app.repository.get(id)
      const backTags = back ? back.tags.length : -1
      record('S13', indexed && goneAfterUndo && !!back && backTags === tagIds.length, { indexed, goneAfterUndo, restoredAfterRedo: !!back, restoredTags: backTags })
    })

    const A = () => app.repository.get(agent._id)
    const viewOf = (m, diagram) => diagram.ownedViews.find(v => v.model === m)

    // S1 — enum Tag with empty value; set and reset through the engine.
    attempt('S1', () => {
      const a = A()
      const tag = mu.findTag(a, 'creativity')
      const initial = { kind: tag.kind, value: tag.value, options: tag.options, toString: String(tag.toString()) }
      const p = defs.conceptById('agent').properties.find(q => q.name === 'creativity')
      props.setProperty(a, p, 'high')
      const afterSet = mu.findTag(A(), 'creativity').value
      props.setProperty(A(), p, '')
      const afterReset = mu.findTag(A(), 'creativity').value
      record('S1', initial.kind === 'enum' && initial.value === '' && afterSet === 'high' && afterReset === '', { initial, afterSet, afterReset })
    })

    // V-001 — same model element, second view in another component diagram.
    attempt('V-001', () => {
      const cd2 = app.factory.createDiagram({ id: 'UMLComponentDiagram', parent: pkg, diagramInitializer: d => { d.name = 'SelfTest Second View' } })
      const v2 = create.addViewOf(A(), cd2, 60, 60)
      app.engine.setProperty(A(), 'name', 'RenamedAgent')
      record('V-001', !!v2 && v2.model === A() && viewOf(A(), cd).model.name === 'RenamedAgent' && v2._parent === cd2,
        { secondViewCreated: !!v2, secondViewModelIsSame: !!v2 && v2.model === A(), secondViewInSecondDiagram: !!v2 && v2._parent === cd2 })
      app.diagrams.setCurrentDiagram(cd)
    })

    const rel = (id, kind, tailKey, headView) => attempt(id, () => {
      const tv = viewOf(app.repository.get(views[tailKey].model._id), cd)
      const r = create.createRelation({ knowhereRelation: kind, diagram: cd, tailView: tv, headView, tailModel: tv.model, headModel: headView.model, x1: tv.left, y1: tv.top, x2: headView.left, y2: headView.top })
      const m = r && r.model
      record(id, !!m, { type: m && mu.typeName(m), stereotype: m && (mu.knowhereStereotypeName(m) || m.stereotype || ''), source: m && m.source && m.source.name, target: m && m.target && m.target.name, owner: m && m._parent && m._parent.name, json: m ? JSON.parse(app.repository.writeObject(m)) : null })
      return m
    })

    const toolView = viewOf(app.repository.get(views.tool.model._id), cd)
    // S12 — Required Tool: actual model and serialized representation.
    const req = rel('S12', 'requires-tool', 'agent', toolView)
    if (req) {
      record('S12-encoding', mu.typeName(req) === 'UMLDependency' && !req.stereotype && req.source === A() && req._parent === A(),
        { note: 'Dependency without stereotype, owned by the requiring component' })
    }
    rel('rel:provides-tool', 'provides-tool', 'mcp-server', toolView)
    rel('rel:uses', 'uses', 'agent', viewOf(app.repository.get(views.model.model._id), cd))

    // Policy with element context (SB-2) + «enforces» to its Constraint view (S4).
    let policy = null
    attempt('policy', () => {
      const res = create.createPolicy({ owner: A(), diagram: cd, fromElementContext: true })
      policy = res instanceof type.View ? res.model : res
      record('policy', mu.knowhereStereotypeName(policy) === 'Policy' && policy.constrainedElements.length === 1 && policy.constrainedElements[0] === A(),
        { viewCreated: res instanceof type.View, owner: policy._parent.name, constrained: policy.constrainedElements.map(e => e.name), tags: policy.tags.map(t => t.name) })
    })
    if (policy) {
      const pv = viewOf(policy, cd)
      if (pv) rel('S4-enforces', 'enforces', 'guardrail', pv)
      else record('S4-enforces', false, 'no Constraint view on the component diagram')
    }

    // Action.outputTemplate (WF-009): a reference Tag to the «Template», 0..1.
    attempt('output-template', () => {
      const tpl = app.repository.get(views.template.model._id)
      const docProp = defs.conceptById('template').properties.find(q => q.name === 'documentation')
      props.setProperty(tpl, docProp, '## Template\n# Mission: {{missionName}}\n\n## Placeholders\n- {{missionName}} (required): short mission name')
      app.engine.setProperty(tpl, 'name', 'TemplateExpressionInitialeMission')
      const activity = app.factory.createModel({ id: 'UMLActivity', parent: pkg, modelInitializer: m => { m.name = 'SelfTest Workflow' } })
      const action = app.factory.createModel({ id: 'UMLAction', parent: activity, field: 'nodes', modelInitializer: m => { m.name = 'Définir la mission' } })
      outputTemplate.setOutputTemplate(action, tpl)
      outputTemplate.setOutputTemplate(action, tpl)
      const tags = mu.outputTemplateTags(action)
      const json = JSON.parse(app.repository.writeObject(action))
      const serialized = (json.tags || []).find(t => t.name === defs.OUTPUT_TEMPLATE_TAG)
      const linked = tags.length === 1 && tags[0].kind === 'reference' && mu.outputTemplateOf(action) === tpl &&
        !!serialized && !!serialized.reference && serialized.reference.$ref === tpl._id
      const findings = validate([tpl, action]).map(r => r.ruleId)
      outputTemplate.clearOutputTemplate(action)
      const cleared = mu.outputTemplateTags(action).length === 0
      record('output-template', linked && cleared && findings.length === 0,
        { tags: tags.length, kind: tags[0] && tags[0].kind, serialized: serialized ? serialized.reference : null, findings, clearedAfterwards: cleared })
    })

    // Validation smoke test: newly created elements miss required properties.
    attempt('validation', () => {
      const elems = []
      pkg.traverse(e => { if (e instanceof type.UMLModelElement) elems.push(e) })
      const res = validate(elems)
      record('validation', res.length > 0, res.map(r => `${r.ruleId} ${r.elem.name}`))
    })

    record('S11', null, 'Property dialog: manual check — select an element, Tools > Knowhere > Edit Knowhere Properties… (also on an Action: outputTemplate dropdown)')
  } catch (e) {
    record('selftest', false, 'aborted: ' + e.stack)
  } finally {
    if (pkg) {
      try { app.engine.deleteElements([pkg], []) } catch (e) { record('cleanup', false, e.message) }
    }
  }

  const result = {
    staruml: app.metadata ? app.metadata.version : null,
    extension: require('../package.json').version,
    timestamp: new Date().toISOString(),
    summary: { pass: checks.filter(c => c.status === 'PASS').length, fail: checks.filter(c => c.status === 'FAIL').length },
    checks
  }
  fs.writeFileSync(RESULT_FILE, JSON.stringify(result, null, 2))
  app.dialogs.showInfoDialog(`Knowhere self-test: ${result.summary.pass} PASS, ${result.summary.fail} FAIL.\nResult written to ${RESULT_FILE}`)
  return result
}

module.exports = { runSelfTest, RESULT_FILE }
