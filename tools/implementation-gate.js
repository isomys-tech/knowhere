'use strict'

const fs = require('node:fs')

const axes = {
  conformity: ['PASS', 'FAIL', 'UNVERIFIED'],
  qualification: ['PASS', 'FAIL', 'PARTIAL', 'UNVERIFIED'],
  readiness: ['PASS', 'FAIL', 'PARTIAL', 'UNVERIFIED']
}
const technicalKinds = new Set(['implementation', 'test'])
const findingKinds = new Set([
  ...technicalKinds, 'model', 'specification', 'method', 'runtime', 'authorization', 'risk'
])

function record (value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(label + ' must be an object')
  }
  return value
}

function nonempty (value, label) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError(label + ' must be a non-empty string')
  }
  return value.trim()
}

function list (value, label) {
  if (!Array.isArray(value)) throw new TypeError(label + ' must be an array')
  return value
}

function evidence (value, label, required = false) {
  const refs = list(value, label).map(ref => nonempty(ref, label + ' item'))
  if (required && refs.length === 0) throw new TypeError(label + ' requires evidence')
  return refs
}

function fingerprint (value, label, pattern) {
  if (typeof value !== 'string' || !pattern.test(value)) {
    throw new TypeError(label + ' requires a full immutable fingerprint')
  }
  return value
}

function inspectAttempt (attempt, baseline) {
  record(attempt, 'attempt')
  const candidate = fingerprint(attempt.candidate, 'candidate', /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/)
  const implementer = nonempty(attempt.implementer, 'implementer')
  if (attempt.review === undefined || attempt.review === null) return { candidate }
  const review = record(attempt.review, 'review')
  const reviewer = nonempty(review.reviewer, 'reviewer')
  if (reviewer.toLowerCase() === implementer.toLowerCase()) {
    throw new Error('Implementer and reviewer must be distinct')
  }
  if (review.candidate !== candidate || review.baseline !== baseline) {
    throw new Error('Review must bind to the exact candidate and model baseline')
  }
  const results = {}
  for (const [name, statuses] of Object.entries(axes)) {
    const axis = record(review[name], name)
    if (!statuses.includes(axis.status)) throw new Error('Unknown status for ' + name)
    evidence(axis.evidence, name + ' evidence', axis.status === 'PASS' || axis.status === 'PARTIAL')
    results[name] = axis.status
  }
  const findings = new Map()
  for (const finding of list(review.findings, 'findings')) {
    record(finding, 'finding')
    const id = nonempty(finding.id, 'finding ID')
    if (findings.has(id)) throw new Error('Duplicate finding ID: ' + id)
    if (!findingKinds.has(finding.kind)) throw new Error('Unknown finding kind: ' + id)
    nonempty(finding.obligation, 'obligation for ' + id)
    evidence(finding.evidence, 'evidence for ' + id, finding.kind !== 'risk')
    if (finding.blockedBy !== undefined && !technicalKinds.has(finding.kind)) {
      throw new Error('Only technical findings can declare blockers: ' + id)
    }
    const blockedBy = finding.blockedBy === undefined
      ? {} : { blockedBy: list(finding.blockedBy, 'blockedBy').map(id => nonempty(id, 'blocker ID')) }
    findings.set(id, { ...finding, id, ...blockedBy })
  }
  if ([...findings.values()].some(finding => technicalKinds.has(finding.kind)) &&
    Object.values(results).every(status => status === 'PASS')) {
    throw new Error('A demonstrated technical defect contradicts the reported PASS results')
  }
  const resolutions = referencesByFinding(review.resolved ?? [], 'resolution')
  const progress = referencesByFinding(review.progress ?? [], 'progress')
  for (const id of resolutions.keys()) {
    if (findings.has(id) || progress.has(id)) throw new Error('Inconsistent resolution: ' + id)
  }
  return { candidate, results, findings, resolutions, progress }
}

function referencesByFinding (entries, label) {
  const proofs = new Map()
  for (const entry of list(entries, label + ' findings')) {
    record(entry, label)
    const id = nonempty(entry.id, label + ' ID')
    if (proofs.has(id)) throw new Error('Duplicate ' + label + ': ' + id)
    proofs.set(id, evidence(entry.evidence, label + ' evidence for ' + id, true))
  }
  return proofs
}

function isBlocker (kind) {
  return kind !== 'risk' && !technicalKinds.has(kind)
}

function nextStep (attempt, baseline, corrections, maxCorrections, pending, noProgress) {
  const summary = { baseline, candidate: attempt.candidate, axes: attempt.results ?? null, corrections }
  const findings = [...pending.values()]
  const verdict = (status, next, reason) => ({ ...summary, status, next, reason, findings })
  if (!attempt.results) return verdict('REVIEW', 'REVIEW', 'Independent review required')
  const technical = findings.filter(finding => technicalKinds.has(finding.kind))
  const blockers = findings.filter(finding => isBlocker(finding.kind))
  const correctable = technical.filter(finding => !blockers.length ||
    (finding.blockedBy !== undefined && finding.blockedBy.every(id => !pending.has(id))))
  if (correctable.length) {
    if (corrections >= maxCorrections) return verdict('REWORK', 'STOP', 'Correction budget exhausted')
    if (noProgress) return verdict('REWORK', 'STOP', 'No demonstrated progress')
    return {
      ...verdict('REWORK', 'CORRECT', 'Correct and independently recheck the new candidate'),
      correctionIds: correctable.map(finding => finding.id)
    }
  }
  if (blockers.length) return verdict('BLOCKED', 'ESCALATE', 'Decision or external prerequisite required')
  if (Object.values(attempt.results).includes('FAIL')) {
    return verdict('REVIEW', 'REVIEW', 'A failed result requires a documented finding before correction')
  }
  if (attempt.results.qualification === 'UNVERIFIED') {
    return verdict('REVIEW', 'REVIEW', 'Qualification has not been verified')
  }
  if (Object.values(attempt.results).every(status => status === 'PASS')) {
    return verdict('RELEASE_CANDIDATE', 'REPORT', 'The reviewed candidate may be submitted for release authorization')
  }
  return verdict('QUALIFIED_WITH_LIMITATIONS', 'REPORT', 'Review complete with unverified or partial results')
}

function requireNewEvidence (knownEvidence, id, proofs, label) {
  const prior = knownEvidence.get(id)
  if (prior && proofs.every(proof => prior.has(proof))) {
    throw new Error(label + ' requires new independent evidence: ' + id)
  }
}

function updateFindings (attempt, pending, knownKinds, knownEvidence, previousCorrections) {
  const progressed = new Set()
  for (const [id, proofs] of attempt.resolutions) {
    if (!pending.delete(id)) throw new Error('Resolution of unknown open finding: ' + id)
    requireNewEvidence(knownEvidence, id, proofs, 'Resolution')
    if (previousCorrections.has(id)) progressed.add(id)
  }
  for (const [id, finding] of attempt.findings) {
    const kind = knownKinds.get(id)
    if (kind && kind !== finding.kind) throw new Error('Finding kind cannot change: ' + id)
    knownKinds.set(id, finding.kind)
    pending.set(id, finding)
  }
  for (const [id, finding] of attempt.findings) {
    for (const dependency of finding.blockedBy || []) {
      if (!knownKinds.has(dependency) || !isBlocker(knownKinds.get(dependency))) {
        throw new Error('Unknown non-technical blocker ' + dependency + ' for ' + id)
      }
    }
  }
  return progressed
}

function evaluateGate (journal) {
  record(journal, 'journal')
  if (journal.version !== 1) throw new Error('Unsupported review journal version')
  const baseline = fingerprint(journal.baseline, 'model baseline', /^[a-f0-9]{64}$/)
  nonempty(journal.languageVersion, 'Knowhere version')
  const maxCorrections = journal.maxCorrections ?? 3
  if (!Number.isSafeInteger(maxCorrections) || maxCorrections < 0) {
    throw new RangeError('maxCorrections must be a non-negative integer')
  }
  const attempts = list(journal.attempts, 'attempts').map(attempt => inspectAttempt(attempt, baseline))
  if (attempts.length === 0) throw new Error('A candidate is required')
  if (attempts.length - 1 > maxCorrections) throw new Error('Correction budget exceeded')
  if (new Set(attempts.map(attempt => attempt.candidate)).size !== attempts.length) {
    throw new Error('Correction attempts require distinct candidate fingerprints')
  }
  const pending = new Map()
  const knownKinds = new Map()
  const knownEvidence = new Map()
  let result
  for (const [index, attempt] of attempts.entries()) {
    if (result?.next === 'REVIEW') throw new Error('Complete the review of the prior candidate before adding a new one')
    if (result && result.next !== 'CORRECT') {
      throw new Error('Journal ended with ' + result.next + '; a new mandate is required')
    }
    if (!attempt.results && index !== attempts.length - 1) {
      throw new Error('An unreviewed candidate cannot precede a correction')
    }
    const previousCorrections = new Set(result?.correctionIds)
    let noProgress = false
    if (attempt.results) {
      const progressed = updateFindings(attempt, pending, knownKinds, knownEvidence, previousCorrections)
      for (const [id, proofs] of attempt.progress) {
        if (!previousCorrections.has(id) || !pending.has(id)) {
          throw new Error('Progress must concern a still-open technical finding in the correction lot: ' + id)
        }
        requireNewEvidence(knownEvidence, id, proofs, 'Progress')
        progressed.add(id)
      }
      for (const [id, proofs] of [
        ...[...attempt.findings].map(([id, finding]) => [id, finding.evidence]),
        ...attempt.progress,
        ...attempt.resolutions
      ]) {
        const refs = knownEvidence.get(id) || new Set()
        for (const proof of proofs) refs.add(proof.trim())
        knownEvidence.set(id, refs)
      }
      noProgress = previousCorrections.size > 0 && progressed.size === 0
    }
    result = nextStep(attempt, baseline, index, maxCorrections, pending, noProgress)
  }
  return result
}

if (require.main === module) {
  if (process.argv.length !== 3) {
    console.error('Usage: node tools/implementation-gate.js <journal.json>')
    process.exitCode = 2
  } else {
    try {
      const result = evaluateGate(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')))
      console.log(JSON.stringify(result, null, 2))
    } catch (error) {
      console.error(error.message)
      process.exitCode = 2
    }
  }
}

module.exports = { evaluateGate }
