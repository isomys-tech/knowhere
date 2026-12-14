/*
 * StarUML validation entry point (loaded in the MAIN process by the
 * extension loader; pushes into the global `rules` array, like StarUML's
 * built-in rules). Runs on project load/save when validation is enabled.
 */
const { RULES } = require('./lib/rules')

for (const r of RULES) {
  rules.push({
    id: r.id,
    message: `[${r.severity}] ${r.message}`,
    appliesTo: r.appliesTo,
    constraint: r.check
  })
}
