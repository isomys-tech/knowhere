'use strict'

const assert = require('node:assert/strict')
const test = require('node:test')
const { evaluateGate } = require('./implementation-gate')

const baseline = 'a'.repeat(64)
const candidate = 'b'.repeat(40)
const corrected = 'c'.repeat(40)
const failure = {
  id: 'outcome-loss',
  kind: 'implementation',
  obligation: 'activity:qualify/decision',
  evidence: ['run independent-1: result overwritten']
}

function attempt (revision = candidate, findings = [], resolved = []) {
  const axis = (status, ref) => ({ status, evidence: [ref] })
  return {
    candidate: revision,
    implementer: 'builder',
    review: {
      candidate: revision,
      baseline,
      reviewer: 'separate reviewer',
      conformity: axis(findings.length ? 'FAIL' : 'PASS', 'review/model-map'),
      qualification: axis(findings.length ? 'FAIL' : 'PASS', 'review/scenario'),
      readiness: axis('PARTIAL', 'review/local-only'),
      findings,
      resolved
    }
  }
}

function journal (...attempts) {
  return { version: 1, baseline, languageVersion: '0.1.0-alpha', attempts }
}

test('requests an independent review when no reviewed candidate exists', () => {
  const result = evaluateGate(journal({ candidate, implementer: 'builder' }))
  assert.equal(result.next, 'REVIEW')
})

test('demonstrated error can be corrected and requalified with new evidence', () => {
  const first = attempt(candidate, [failure])
  assert.equal(evaluateGate(journal(first)).next, 'CORRECT')
  const second = attempt(corrected, [], [{ id: failure.id, evidence: ['run independent-2'] }])
  const result = evaluateGate(journal(first, second))
  assert.equal(result.corrections, 1)
  assert.equal(result.status, 'QUALIFIED_WITH_LIMITATIONS')
  assert.deepEqual(result.axes, { conformity: 'PASS', qualification: 'PASS', readiness: 'PARTIAL' })
})

test('omitting an old finding cannot clear it', () => {
  const result = evaluateGate(journal(attempt(candidate, [failure]), attempt(corrected)))
  assert.equal(result.next, 'STOP')
  assert.equal(result.findings[0].id, failure.id)
})

test('repetition without progress and correction budget exhaustion terminate the loop', () => {
  const first = attempt(candidate, [failure])
  const second = attempt(corrected, [failure])
  assert.equal(evaluateGate(journal(first, second)).next, 'STOP')
  assert.equal(evaluateGate({ ...journal(first), maxCorrections: 0 }).reason,
    'Correction budget exhausted')
})

test('architectural decisions are escalated instead of corrected as code defects', () => {
  const model = { ...failure, kind: 'model' }
  const result = evaluateGate(journal(attempt(candidate, [model, { ...failure, id: 'other' }])))
  assert.equal(result.next, 'ESCALATE')
  assert.equal(result.findings[0].kind, 'model')
})

test('a mixed batch corrects only independently verified work, then escalates the rest', () => {
  const prerequisite = { ...failure, id: 'provider-access', kind: 'authorization' }
  const eligible = { ...failure, blockedBy: [] }
  const dependent = { ...failure, id: 'provider-recovery', blockedBy: [prerequisite.id] }
  const first = attempt(candidate, [eligible, prerequisite, dependent])
  const correction = evaluateGate(journal(first))
  assert.equal(correction.next, 'CORRECT')
  assert.deepEqual(correction.correctionIds, [failure.id])
  assert.deepEqual(correction.findings.map(f => f.id), [failure.id, prerequisite.id, dependent.id])

  const second = attempt(corrected, [], [{ id: failure.id, evidence: ['run independent-2'] }])
  const after = evaluateGate(journal(first, second))
  assert.equal(after.next, 'ESCALATE')
  assert.deepEqual(after.findings.map(f => f.id), [prerequisite.id, dependent.id])
  const exhausted = evaluateGate({ ...journal(first), maxCorrections: 0 })
  assert.equal(exhausted.next, 'STOP')
  assert.equal(exhausted.findings.length, 3)
})

test('mixed findings without independence remain visible and invalid blockers are rejected', () => {
  const prerequisite = { ...failure, id: 'provider-access', kind: 'runtime' }
  const first = attempt(candidate, [prerequisite, failure])
  const result = evaluateGate(journal(first))
  assert.equal(result.next, 'ESCALATE')
  assert.deepEqual(result.findings.map(f => f.id), [prerequisite.id, failure.id])
  assert.throws(() => evaluateGate(journal(attempt(candidate, [
    prerequisite, { ...failure, blockedBy: ['missing'] }
  ]))), /Unknown non-technical blocker/)
})

test('an unresolved technical finding cannot be reclassified as a risk', () => {
  const first = attempt(candidate, [failure])
  const second = attempt(corrected)
  second.review.readiness = { status: 'PASS', evidence: ['production rehearsal'] }
  second.review.findings = [{ ...failure, kind: 'risk' }]
  assert.throws(() => evaluateGate(journal(first, second)), /Finding kind cannot change/)
  second.review.findings = [{ ...failure, id: 'separate-risk', kind: 'risk' }]
  second.review.resolved = [{ id: failure.id, evidence: ['reproduced and verified'] }]
  const resolved = evaluateGate(journal(first, second))
  assert.equal(resolved.status, 'RELEASE_CANDIDATE')
  assert.deepEqual(resolved.findings.map(f => f.id), ['separate-risk'])
})

test('failure on any axis demands a demonstrated finding before a result can be reported', () => {
  for (const axis of ['conformity', 'qualification', 'readiness']) {
    const first = attempt()
    first.review[axis] = { status: 'FAIL', evidence: ['negative result'] }
    first.review.findings = [{ ...failure, kind: 'risk', evidence: [] }]
    const result = evaluateGate(journal(first))
    assert.equal(result.next, 'REVIEW', axis)
    assert.equal(result.axes[axis], 'FAIL')
  }
  const readinessDefect = attempt(candidate, [failure])
  readinessDefect.review.conformity.status = 'PASS'
  readinessDefect.review.qualification.status = 'PASS'
  readinessDefect.review.readiness.status = 'FAIL'
  assert.equal(evaluateGate(journal(readinessDefect)).next, 'CORRECT')
})

test('a stopped journal cannot be resumed by appending a correction', () => {
  const first = attempt(candidate, [failure])
  const stalled = attempt(corrected)
  assert.equal(evaluateGate(journal(first, stalled)).next, 'STOP')
  const third = attempt('d'.repeat(40), [], [{ id: failure.id, evidence: ['late retest'] }])
  assert.throws(() => evaluateGate(journal(first, stalled, third)), /Journal ended with STOP; a new mandate is required/)
})

test('a report ends the journal for both limited qualification and a release candidate', () => {
  for (const status of ['PARTIAL', 'PASS']) {
    const first = attempt()
    first.review.readiness = { status, evidence: ['review/readiness'] }
    assert.equal(evaluateGate(journal(first)).next, 'REPORT')
    assert.throws(() => evaluateGate(journal(first, attempt(corrected))),
      /Journal ended with REPORT; a new mandate is required/)
  }
})

test('an escalated journal cannot continue even if a later candidate resolves the blocker', () => {
  const blocker = { ...failure, kind: 'authorization' }
  const first = attempt(candidate, [blocker])
  const second = attempt(corrected, [], [{ id: blocker.id, evidence: ['new decision'] }])
  assert.equal(evaluateGate(journal(first)).next, 'ESCALATE')
  assert.throws(() => evaluateGate(journal(first, second)),
    /Journal ended with ESCALATE; a new mandate is required/)
})

test('only new QC evidence about an open technical finding keeps a correction going', () => {
  const first = attempt(candidate, [failure])
  const second = attempt(corrected)
  second.review.progress = [{ id: failure.id, evidence: ['independent: persistence now works'] }]
  assert.equal(evaluateGate(journal(first, second)).next, 'CORRECT')

  const third = attempt('d'.repeat(40))
  third.review.progress = second.review.progress
  assert.throws(() => evaluateGate(journal(first, second, third)), /requires new independent evidence/)
  third.review.progress = []
  third.review.findings = [{ ...failure, id: 'follow-up-issue' }]
  const stalled = evaluateGate(journal(first, second, third))
  assert.equal(stalled.next, 'STOP')
  assert.deepEqual(stalled.findings.map(f => f.id), [failure.id, 'follow-up-issue'])
  third.review.progress = [{ id: 'follow-up-issue', evidence: ['new evidence'] }]
  assert.throws(() => evaluateGate(journal(first, second, third)), /still-open technical finding/)

  third.review.progress = [{ id: failure.id, evidence: ['independent: cross-restart retest'] }]
  assert.equal(evaluateGate(journal(first, second, third)).next, 'CORRECT')
})

test('resolution requires independent evidence that is new in the journal', () => {
  const first = attempt(candidate, [failure])
  const second = attempt(corrected, [], [{ id: failure.id, evidence: [...failure.evidence] }])
  second.review.readiness = { status: 'PASS', evidence: ['production rehearsal'] }
  assert.throws(() => evaluateGate(journal(first, second)), /Resolution requires new independent evidence/)
  second.review.resolved[0].evidence.push('independent verified regression')
  assert.equal(evaluateGate(journal(first, second)).status, 'RELEASE_CANDIDATE')
})

test('an unfinished review cannot be bypassed by adding a new candidate', () => {
  const first = attempt()
  first.review.readiness = { status: 'FAIL', evidence: ['negative result without finding'] }
  const second = attempt(corrected)
  second.review.readiness = { status: 'PASS', evidence: ['new production rehearsal'] }
  assert.equal(evaluateGate(journal(first)).next, 'REVIEW')
  assert.throws(() => evaluateGate(journal(first, second)), /Complete the review of the prior candidate/)
})

test('rejects same-author, reused candidate, and stale baseline or review', () => {
  const same = attempt()
  same.review.reviewer = ' BUILDER '
  assert.throws(() => evaluateGate(journal(same)), /distinct/)
  const stale = attempt(corrected)
  stale.review.candidate = candidate
  assert.throws(() => evaluateGate(journal(stale)), /exact candidate/)
  stale.review.candidate = corrected
  stale.review.baseline = corrected
  assert.throws(() => evaluateGate(journal(stale)), /model baseline/)
  assert.throws(() => evaluateGate(journal(attempt(), attempt())), /distinct candidate/)
})

test('separates release candidacy from approval and checks evidence for PASS', () => {
  const fullyQualified = attempt()
  fullyQualified.review.readiness = { status: 'PASS', evidence: ['real integration'] }
  assert.equal(evaluateGate(journal(fullyQualified)).status, 'RELEASE_CANDIDATE')
  fullyQualified.review.readiness.evidence = []
  assert.throws(() => evaluateGate(journal(fullyQualified)), /requires evidence/)
})

test('qualification must be verified before reporting a qualified result', () => {
  const first = attempt()
  first.review.qualification = { status: 'UNVERIFIED', evidence: [] }
  assert.equal(evaluateGate(journal(first)).status, 'REVIEW')
  first.review.conformity = first.review.qualification
  first.review.readiness = first.review.qualification
  const result = evaluateGate(journal(first))
  assert.equal(result.next, 'REVIEW')
  assert.equal(result.axes.qualification, 'UNVERIFIED')

  first.review.qualification = { status: 'PARTIAL', evidence: ['local qualification results'] }
  assert.equal(evaluateGate(journal(first)).status, 'QUALIFIED_WITH_LIMITATIONS')
})

test('partial qualification and readiness both require evidence', () => {
  for (const axis of ['qualification', 'readiness']) {
    const first = attempt()
    first.review[axis] = { status: 'PARTIAL', evidence: [] }
    assert.throws(() => evaluateGate(journal(first)), new RegExp(axis + ' evidence requires evidence'))
  }
})
