# Knowhere — StarUML extension

StarUML 7 extension implementing the Knowhere modelling language. The canonical semantics live in [`/specs`](../specs). This extension only implements them.

Package: `ppbarzin.knowhere` · Extension version: 0.4.0 (alpha) · Implements Knowhere language 0.1.0-alpha.2 and reads 0.1.0-alpha · Targets StarUML 7.x

The **extension version** identifies this tooling build. The **language version** identifies the semantic contract a model conforms to; it is declared by the model itself (Knowhere profile tag `languageVersion`) and defined in `lib/definitions.js` (`LANGUAGE_VERSION`).

## Install

Use StarUML 7.x and follow the [installation guide](../docs/en/getting-started.md#1-install-the-extension). Keep the directory layout intact.

## What it provides

| Feature | Where |
| --- | --- |
| Knowhere UML profile (18 stereotypes + `languageVersion` Tag), imported automatically with fixed ids | `profiles/knowhere-profile.json` (generated) |
| Toolbox groups: Knowhere — Elements / Relations / Rules / Deployment / Actors | `toolbox/toolbox.json` (generated) |
| Element creation: UML metaclass + stereotype reference + empty semantic Tags, one Undo | `lib/create.js` |
| Relations: `«uses»`, Requires Tool, Provides Tool, `«enforces»` | `lib/create.js` |
| Policy: `UMLConstraint` + `«Policy»`, scope by `constrainedElements` (SB-2) | `lib/create.js` |
| Property dialog (strings, enums, `capabilities` multi-select) | `lib/properties.js` |
| Swimlane responsibility: **Set Partition Element...** (`represents` reference Tag) | `lib/partition.js` |
| Expected deliverable of an Action: `outputTemplate` reference Tag to a `«Template»`, edited in **Edit Knowhere Properties...** or with **Set / Clear Output Template** | `lib/output-template.js`, `lib/properties.js` |
| Profile upgrade of older projects: **Update Knowhere Profile** (explicit, never on open), also run when a Knowhere element is created; the missing stereotypes (e.g. `«Template»`) are imported once, never duplicated | `lib/profile.js` |
| **Declare Language Version...** for unversioned models (explicit, never automatic) | `lib/profile.js` |
| Keeps the Knowhere stereotype when renaming through StarUML's QuickEdit | `lib/stereotype-guard.js` |
| Validation of structure, interactions, workflows, state machines, deployment and language version (StarUML Validation panel on open/save, and on demand) | `rules.js`, `lib/rules.js` |
| Self-test and static acceptance example builder | `lib/selftest.js`, `lib/acceptance.js` |
| `.mdj` inspector: language version, elements, relations, interactions, workflows, state machines, deployments, behavioural Tool calls (`toolCalls`, informative), findings | `tools/mdj-inspect.js` |
| Composition of the end-to-end acceptance model from the per-stage StarUML evidence | `tools/compose-acceptance.js` |

The menu is **Tools > Knowhere**. The diagram context menu has **Edit Knowhere Properties…**, **Add Knowhere Policy**, **Set Partition Element…** and **Set Output Template…**.

On diagrams, label display shows `«Tool»` and `«Prompt»` for their Knowhere stereotypes. Policy notes show the name alongside the specification. Tool operations are hidden by default on new views. Select a Tool view and clear **Suppress Operations** in its style settings to display them.

A Prompt can declare an [input contract](../specs/30-artifacts/prompt.md). Enable **Declare Prompt inputs** in **Edit Knowhere Properties…**, then choose **Add Prompt Parameter…**. Style settings control the native **Suppress Attributes** and **Show Multiplicity** options. The [example model](../examples/prompt-inputs/README.md) includes required, optional, empty and undeclared cases.

## Single source of implementation

`lib/definitions.js` is the only place where concepts, stereotypes, metaclasses, properties and values are listed. It is derived from `/specs`, and `tests/knowhere.test.js` fails if it drifts from them. Regenerate the derived files after editing it:

```bash
node tools/build-profile.js && node tools/build-toolbox.js
```

## Tests

```bash
npm test                                   # node --test, no dependency (includes the end-to-end acceptance contract)
node tools/mdj-inspect.js <model.mdj>      # semantic summary and validation of a saved model
node tools/mdj-inspect.js --qualify <model.mdj>  # require a supported version and no validation errors
```

## Manual verification in StarUML

1. Restart StarUML. The Toolbox of a Component Diagram shows the "Knowhere — …" groups.
2. **File > New**, then **Tools > Knowhere > Run Self-Test (new empty project)**. The dialog reports PASS/FAIL, and the details are written to `staruml-extension/.selftest-result.json`.
3. **File > New**, then **Tools > Knowhere > Build Acceptance Example** (static part). Save the project, then run `node tools/mdj-inspect.js <file>.mdj`.
   The full end-to-end acceptance model is `examples/acceptance/knowhere-acceptance.mdj`.
4. Create an element from the Toolbox, then right-click it and choose **Edit Knowhere Properties…** (this is the manual check S11).

The `.mdj` encoding is documented for implementation AIs in [`ai-manual/en/mdj-encoding.md`](../ai-manual/en/mdj-encoding.md).
