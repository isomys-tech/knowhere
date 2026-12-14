# Contributing to Knowhere

Use the repository Issues tab for feedback. Include the Knowhere extension version, StarUML version and a small, shareable example where possible. For a validator issue, include the rule ID, the behaviour you expected and the result you observed. Describe the modelling use case before proposing a language change.

Test extension and CLI changes with Node.js 22 LTS:

```sh
npm --prefix staruml-extension test
node --test tools/implementation-gate.test.js
node staruml-extension/tools/mdj-inspect.js examples/acceptance/knowhere-acceptance.mdj
```

Changes to the profile or toolbox should keep their generated JSON and tests in sync. See the [extension guide](staruml-extension/README.md) and [language specifications](specs/00-specification-generale-v0.3.md). For a UI change, include the StarUML 7.x version and the manual steps you verified.

To build and check the bilingual documentation site:

```sh
cd website
npm ci
npm run build
node scripts/check-links.mjs
```

Submit a focused pull request with the motivation and verification steps. Use generic example data and models that you have permission to share.
