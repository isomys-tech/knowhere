#!/usr/bin/env node
/*
 * Generate profiles/knowhere-profile.json from lib/definitions.js.
 *
 *   node tools/build-profile.js           # write the profile
 *   node tools/build-profile.js --check   # exit 1 if the committed file is stale
 *
 * The profile mirrors StarUML's own UMLStandardProfile structure:
 * UMLProfile > UMLMetaClass + UMLStereotype (> UMLExtension stereotype -> metaclass).
 * Ids are deterministic so that every project importing the profile shares
 * the same stereotype identities. It is imported with
 * app.project.importFromJson(), which keeps ids (importFromFile replaces them).
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const defs = require('../lib/definitions')

const OUT = path.join(__dirname, '..', 'profiles', 'knowhere-profile.json')

// 20-char base64 id, same shape as StarUML ids.
function id (key) {
  return crypto.createHash('sha1').update('knowhere:' + key).digest().subarray(0, 15).toString('base64')
}

function build () {
  const profileId = id('profile')
  const metaclasses = [...new Set([
    ...defs.CONCEPTS.map(c => c.metaclass),
    ...defs.RELATIONS.map(r => r.metaclass)
  ])].sort()

  const owned = metaclasses.map(mc => ({
    _type: 'UMLMetaClass', _id: id('metaclass:' + mc), _parent: { $ref: profileId }, name: mc
  }))

  const stereotypes = [
    ...defs.CONCEPTS.map(c => ({ key: c.id, name: c.stereotype, metaclass: c.metaclass, doc: `Knowhere concept '${c.id}' (${c.spec}).` +
      (c.id === 'prompt' ? ' Optional input contract: instance Boolean Tag declaresInputs and owned UML attributes (PR-004).' : '') })),
    ...defs.RELATIONS.map(r => ({ key: 'relation:' + r.id, name: r.stereotype, metaclass: r.metaclass, doc: `Knowhere relation '${r.id}' (specs/60-relations/relations.md, ${r.decision}).` }))
  ]
  for (const s of stereotypes) {
    const stId = id('stereotype:' + s.key)
    owned.push({
      _type: 'UMLStereotype',
      _id: stId,
      _parent: { $ref: profileId },
      name: s.name,
      documentation: s.doc,
      ownedElements: [{
        _type: 'UMLExtension',
        _id: id('extension:' + s.key),
        _parent: { $ref: stId },
        source: { $ref: stId },
        target: { $ref: id('metaclass:' + s.metaclass) }
      }]
    })
  }

  return {
    _type: 'UMLProfile',
    _id: profileId,
    name: defs.PROFILE_NAME,
    documentation: 'Knowhere UML profile. Generated from staruml-extension/lib/definitions.js; the canonical definition of Knowhere is /specs.',
    // The model's Knowhere language version (VR-001): one Tag on the profile.
    tags: [{
      _type: 'Tag',
      _id: id('tag:' + defs.LANGUAGE_VERSION_TAG),
      _parent: { $ref: profileId },
      name: defs.LANGUAGE_VERSION_TAG,
      kind: 'string',
      value: defs.LANGUAGE_VERSION
    }],
    ownedElements: owned
  }
}

function render () {
  return JSON.stringify(build(), null, 2) + '\n'
}

if (require.main === module) {
  const text = render()
  if (process.argv.includes('--check')) {
    const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : ''
    if (current !== text) {
      console.error('profiles/knowhere-profile.json is stale: run node tools/build-profile.js')
      process.exit(1)
    }
    console.log('profile up to date')
  } else {
    fs.mkdirSync(path.dirname(OUT), { recursive: true })
    fs.writeFileSync(OUT, text)
    console.log('wrote', path.relative(process.cwd(), OUT))
  }
}

module.exports = { build, render, id, OUT }
