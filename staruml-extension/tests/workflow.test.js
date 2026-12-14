// Workflows — specs/45-mappings-uml/workflow.md (Guardian decision D-ACT-1)
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const os = require('os')
const { Worker } = require('worker_threads')
const path = require('path')

const { RULES, validate } = require('../lib/rules')
const { loadJson } = require('../tools/mdj-loader')
const { inspect } = require('../tools/mdj-inspect')
const { makeModel } = require('./fixture')

const REPO = path.join(__dirname, '..', '..')
const activityFrom = json => json.ownedElements.find(e => e._type === 'UMLModel').ownedElements.find(e => e._id === 'ACT')
const findings = json => validate(loadJson(json).elements).map(r => `${r.ruleId}:${r.severity}:${r.elem.name}`).sort()

// StarUML-shaped workflow: Activity > groups (partitions owning nodes) + edges.
// lanes: [{ name, represents?: element | 'string-tag' }]
function workflow (lanes) {
  const m = makeModel()
  const agent = m.element('agent', 'SupportAgent', { mission: 'Answer support requests.' })
  const human = m.element('human', 'Approver')
  const tool = m.element('tool', 'CRMLookup', { capability: 'Look up CRM records.' })
  tool.operations = [{ _type: 'UMLOperation', _id: 'OP1', _parent: { $ref: tool._id }, name: 'getCustomer' }]
  const act = { _type: 'UMLActivity', _id: 'ACT', _parent: { $ref: m.model._id }, name: 'SupportWorkflow', nodes: [], edges: [], groups: [] }
  m.model.ownedElements.push(act)
  const resolve = r => (r === 'agent' ? agent : r === 'human' ? human : r)
  const partitions = lanes.map((l, i) => {
    const p = { _type: 'UMLActivityPartition', _id: 'P' + i, _parent: { $ref: act._id }, name: l.name, nodes: [], tags: [] }
    if (l.represents === 'string-tag') p.tags.push({ _type: 'Tag', _id: 'PT' + i, _parent: { $ref: p._id }, name: 'represents', kind: 'string', value: 'SupportAgent' })
    else if (l.represents) p.tags.push({ _type: 'Tag', _id: 'PT' + i, _parent: { $ref: p._id }, name: 'represents', kind: 'reference', reference: { $ref: resolve(l.represents)._id } })
    act.groups.push(p)
    return p
  })
  const node = (id, type, name, lane, extra = {}) => {
    const owner = lane === null ? act : partitions[lane]
    const n = { _type: type, _id: id, _parent: { $ref: owner._id }, name, ...extra }
    owner.nodes.push(n)
    return n
  }
  node('N0', 'UMLInitialNode', 'Start', 0)
  node('N1', 'UMLAction', 'Agent reasons', 0)
  node('N2', 'UMLAction', 'Lookup CRM', 0, { kind: 'callOperation', target: { $ref: 'OP1' } })
  node('N3', 'UMLAction', 'Request human approval', lanes.length > 1 ? 1 : 0)
  node('N4', 'UMLDecisionNode', 'Approved?', 0)
  node('N5', 'UMLAction', 'Execute', null)
  node('N6', 'UMLActivityFinalNode', 'End', 0)
  const flow = (s, t, guard) => act.edges.push({ _type: 'UMLControlFlow', _id: `E${s}${t}`, _parent: { $ref: act._id }, source: { $ref: s }, target: { $ref: t }, ...(guard ? { guard } : {}) })
  flow('N0', 'N1'); flow('N1', 'N2'); flow('N2', 'N3'); flow('N3', 'N4')
  flow('N4', 'N5', 'approve'); flow('N4', 'N6', 'reject'); flow('N5', 'N6')
  // A string: loadJson resolves references in place, so each load needs fresh data.
  return JSON.stringify(m.json())
}

test('workflow spec identifiers are present in /specs', () => {
  const spec = fs.readFileSync(path.join(REPO, 'specs/45-mappings-uml/workflow.md'), 'utf8')
  const ruleIds = [...new Set(RULES.filter(r => r.id.startsWith('WF-')).map(r => r.id))]
  for (const id of ['WF-003', 'WF-004', 'WF-005', 'WF-006', 'WF-007', 'WF-008', 'WF-009', 'WF-010', ...ruleIds]) assert.ok(spec.includes(id), id)
  assert.deepEqual(ruleIds, ['WF-V001', 'WF-V002', 'WF-V003', 'WF-V004', 'WF-V005', 'WF-V006', 'WF-V007', 'WF-V009', 'WF-V010', 'WF-V011', 'WF-V013', 'WF-V014', 'WF-V015'])
})

test('represented partitions give each node a deterministic responsible element', () => {
  const json = workflow([{ name: 'Agent lane', represents: 'agent' }, { name: 'Approval lane', represents: 'human' }])
  assert.deepEqual(findings(json), [])
  const w = inspect(loadJson(json)).workflows[0]
  const by = name => w.nodes.find(n => n.name === name)
  assert.equal(by('Agent reasons').responsible.name, 'SupportAgent')
  assert.equal(by('Agent reasons').responsible.concept, 'agent')
  assert.equal(by('Request human approval').responsible.concept, 'human')
  assert.equal(by('Execute').responsible, null, 'outside any represented partition: performer unspecified')
  assert.deepEqual(by('Lookup CRM').target, { name: 'getCustomer', umlType: 'UMLOperation', owner: { name: 'CRMLookup', id: by('Lookup CRM').target.owner.id, concept: 'tool', umlType: 'UMLInterface' } })
  assert.deepEqual(w.edges.map(e => `${e.source.name}->${e.target.name}${e.guard ? '[' + e.guard + ']' : ''}`), [
    'Start->Agent reasons', 'Agent reasons->Lookup CRM', 'Lookup CRM->Request human approval',
    'Request human approval->Approved?', 'Approved?->Execute[approve]', 'Approved?->End[reject]', 'Execute->End'])
  assert.equal(inspect(loadJson(json)).relations.length, 0, 'behaviour creates no structural relation')
})

test('workflow inspection preserves model documentation on Activities and Actions', () => {
  const json = JSON.parse(workflow([{ name: 'Agent lane', represents: 'agent' }]))
  const act = activityFrom(json)
  const lane = act.groups[0]
  act.documentation = '  Objective: preserve the evidence.\n\n- Read the approved result.  '
  lane.nodes[1].documentation = 'Print the result.\nCheck accents: résultat conforme.'
  lane.nodes[2].documentation = ' \n '
  const structured = {
    _type: 'UMLStructuredActivityNode',
    _id: 'N7',
    _parent: { $ref: lane._id },
    name: 'Control',
    documentation: 'Review the prior authorization.',
    nodes: [
      { _type: 'UMLAction', _id: 'N8', _parent: { $ref: 'N7' }, name: 'Read evidence', documentation: 'Retain the original receipt.' },
      { _type: 'UMLAction', _id: 'N9', _parent: { $ref: 'N7' }, name: 'Write report' }
    ],
    edges: [
      { _type: 'UMLControlFlow', _id: 'E89', _parent: { $ref: 'N7' }, source: { $ref: 'N8' }, target: { $ref: 'N9' } }
    ]
  }
  lane.nodes.push(structured)
  // View text belongs to the diagram representation and must never leak to documentation.
  act.ownedElements = [{
    _type: 'UMLActivityDiagram',
    _id: 'D',
    _parent: { $ref: 'ACT' },
    ownedViews: [{ _type: 'UMLActionView', _id: 'V', _parent: { $ref: 'D' }, model: { $ref: 'N9' }, documentation: 'View-only note' }]
  }]
  const result = () => inspect(loadJson(JSON.stringify(json)))
  const out = result()
  assert.deepEqual(result(), out, 'independent inspections stay deterministic')
  const wf = out.workflows[0]
  const by = id => wf.nodes.find(n => n.id === id)
  const container = { id: 'N7', name: 'Control', umlType: 'UMLStructuredActivityNode' }
  assert.equal(wf.documentation, act.documentation)
  assert.equal(by('N1').documentation, lane.nodes[1].documentation)
  assert.equal(by('N7').documentation, structured.documentation)
  assert.equal(by('N8').documentation, structured.nodes[0].documentation)
  assert.deepEqual(by('N8').container, container)
  assert.equal(by('N8').responsible.name, 'SupportAgent')
  assert.deepEqual(wf.edges.find(e => e.source.id === 'N8').container, container)
  assert.ok(!Object.hasOwn(by('N2'), 'documentation'), 'whitespace-only notes are absent')
  assert.ok(!Object.hasOwn(by('N9'), 'documentation'), 'view text does not describe the Action')
  assert.ok(!Object.hasOwn(by('N1'), 'container'), 'top-level Actions keep their shape')
  assert.deepEqual(out.relations, [], 'documentation creates no structural relation')

  delete act.documentation
  assert.ok(!Object.hasOwn(result().workflows[0], 'documentation'), 'legacy Activities need no documentation')
})

test('workflow documentation survives a large CLI export to an asynchronous stream', async t => {
  const json = JSON.parse(workflow([{ name: 'Agent lane', represents: 'agent' }]))
  const act = activityFrom(json)
  act.documentation = 'Conserver les preuves du résultat.\n'.repeat(5000)
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'knowhere-inspect-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const file = path.join(dir, 'workflow.mdj')
  fs.writeFileSync(file, JSON.stringify(json))
  // The host may complete stdout writes asynchronously. Simulate a delayed
  // sink so the test fails deterministically if the CLI forces an early exit.
  const delayedSink = path.join(dir, 'delayed-stdout.js')
  fs.writeFileSync(delayedSink, [
    'const write = process.stdout.write.bind(process.stdout)',
    'process.stdout.write = (...args) => { setImmediate(() => write(...args)); return false }'
  ].join('\n'))
  const cli = new Worker(path.join(REPO, 'staruml-extension/tools/mdj-inspect.js'), {
    argv: [file], execArgv: ['--require', delayedSink], stdout: true, stderr: true
  })
  const read = async stream => {
    let output = ''
    for await (const chunk of stream.setEncoding('utf8')) output += chunk
    return output
  }
  const [status, stdout, stderr] = await Promise.all([
    new Promise((resolve, reject) => cli.once('exit', resolve).once('error', reject)),
    read(cli.stdout),
    read(cli.stderr)
  ])
  assert.equal(status, 0, stderr)
  const out = JSON.parse(stdout)
  assert.equal(out.workflows[0].documentation, act.documentation)
  assert.deepEqual(out.validation, [])
})

test('partition without valid represents is a WARN; names are never used (WF-V001)', () => {
  // A lane named exactly like the Agent, without reference, must NOT resolve.
  const json = workflow([{ name: 'SupportAgent' }, { name: 'Approver', represents: 'string-tag' }])
  assert.deepEqual(findings(json), ['WF-V001:WARN:Approver', 'WF-V001:WARN:SupportAgent'])
  const w = inspect(loadJson(json)).workflows[0]
  assert.ok(w.nodes.every(n => n.responsible === null))
  assert.ok(w.partitions.every(p => p.represents === null))
})

test('real StarUML experiment: graph, guards and Tool call recovered; lanes without represents warned', () => {
  const out = inspect(loadJson(fs.readFileSync(path.join(REPO, 'examples/workflows/support-workflow.mdj'), 'utf8')))
  assert.equal(out.counts.errors, 0)
  assert.equal(out.counts.relations, 8, 'static relations unchanged by the workflow')
  const w = out.workflows[0]
  assert.equal(w.owner.umlType, 'UMLPackage')
  assert.equal(w.edges.length, 12)
  assert.deepEqual(w.edges.filter(e => e.guard).map(e => e.guard).sort(), ['approve', 'no', 'reject', 'yes'])
  const lookup = w.nodes.find(n => n.name === 'Lookup CRM')
  assert.equal(lookup.kind, 'callOperation')
  assert.equal(lookup.target.name, 'getCustomer')
  assert.equal(lookup.target.owner.concept, 'tool')
  assert.equal(w.nodes.find(n => n.name === 'Request human approval').partition, 'Approver')
  assert.deepEqual(out.validation.map(v => `${v.rule}:${v.element}`).sort(), ['VR-V001:Knowhere', 'WF-V001:Approver', 'WF-V001:SupportAgent'])
})

test('real StarUML experiment: represents persisted as a real reference to the existing elements', () => {
  const file = path.join(REPO, 'examples/workflows/support-workflow-represents.mdj')
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
  const out = inspect(loadJson(fs.readFileSync(file, 'utf8')))
  assert.equal(out.counts.errors, 0)
  assert.deepEqual(out.validation.map(v => v.rule), ['VR-V001'], 'historical evidence predates language versioning')
  assert.equal(out.counts.relations, 8, 'responsibility creates no structural relation')
  const agent = out.elements.find(e => e.concept === 'agent' && e.name === 'SupportAgent')
  const approver = out.elements.find(e => e.concept === 'human' && e.name === 'Approver')
  const w = out.workflows[0]
  assert.deepEqual(w.partitions.map(p => `${p.name}=${p.represents.id}`).sort(), [`Approver=${approver.id}`, `SupportAgent=${agent.id}`])
  assert.equal(w.nodes.find(n => n.name === 'Request human approval').responsible.id, approver.id)
  assert.ok(w.nodes.filter(n => n.name !== 'Request human approval').every(n => n.responsible.id === agent.id))
  // Raw encoding: a Tag of kind 'reference' holding {"$ref": id}, not a name.
  const tags = []
  const walk = x => {
    if (Array.isArray(x)) return x.forEach(walk)
    if (x && typeof x === 'object') {
      if (x._type === 'UMLActivityPartition') tags.push(...(x.tags || []))
      Object.values(x).forEach(walk)
    }
  }
  walk(raw)
  assert.deepEqual(tags.map(t => [t.name, t.kind, Object.keys(t.reference)]), [['represents', 'reference', ['$ref']], ['represents', 'reference', ['$ref']]])
})
