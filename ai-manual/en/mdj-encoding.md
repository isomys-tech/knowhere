# Knowhere — Reading a StarUML `.mdj` model (AI User Manual chapter)

**English** · [Français](../fr/mdj-encoding.md)

**Status:** alpha · **Applies to:** Knowhere language 0.1.0-alpha.2 and 0.1.0-alpha, StarUML extension `ppbarzin.knowhere` 0.4.0, StarUML 7
**Canonical semantics:** `/specs` (this chapter defines only how those semantics are encoded in a `.mdj`).

This chapter tells an implementation AI how to recover Knowhere semantics from a StarUML project file deterministically. The meaning of each construct is defined in [static-semantics.md](static-semantics.md).

## 1. File structure

- A `.mdj` file is JSON. Every model object has `_type` (UML metaclass, e.g. `UMLComponent`) and `_id`.
- A reference is encoded as `{"$ref": "<_id>"}`. `_parent` is a reference to the owning object.
- **Reference integrity (`KH-V001`).** Every `$ref` MUST designate an object of the same file. A reference that does not resolve makes the model invalid. It MUST be reported, and the missing element MUST NOT be guessed.
  - StarUML never writes such a reference, because deleting an element clears the references to it. A dangling reference therefore means the file was edited outside StarUML, for example by a merge or an AI edit.
  - StarUML silently drops an unresolved reference when it loads the file. Check the file before opening it.
- View objects (`_type` ending in `View`) and diagrams (`_type` ending in `Diagram`) carry layout only. They MUST NOT be used as a source of semantics (`10-metamodele` MM-005, model over drawing).

## 2. Knowhere profile and language version

- The project MUST contain one `UMLProfile` whose `name` is `Knowhere`.
- The profile owns one `UMLStereotype` per Knowhere concept and relation. Each stereotype owns one `UMLExtension` whose `target` is a `UMLMetaClass` naming the UML metaclass the stereotype applies to.

- **Language version** (`VR-001`): the `Knowhere` profile carries one Tag `{"name": "languageVersion", "kind": "string", "value": "<version>"}`.
  - This value is the Knowhere language version the model conforms to, for example `0.1.0-alpha.2`. It is not the extension version and not the StarUML version.
  - When the Tag is absent or empty, the model is **unversioned** (it predates the alpha). An AI MUST report it, and MUST also report a version it does not know (`VR-V001`, `VR-V002`).
  - The version MUST NOT be inferred from the stereotypes, the file name or the tool.

## 3. Knowhere elements

- An element IS a Knowhere element if and only if its `stereotype` is a reference to a `UMLStereotype` owned by the `Knowhere` profile.
- The Knowhere concept is identified by the stereotype `name`:

| Stereotype | Concept id | UML `_type` |
| --- | --- | --- |
| `Agent` | `agent` | `UMLComponent` |
| `Model` | `model` | `UMLComponent` |
| `Tool` | `tool` | `UMLInterface` |
| `Memory` | `memory` | `UMLComponent` |
| `KnowledgeBase` | `knowledge-base` | `UMLComponent` |
| `DataStore` | `data-store` | `UMLComponent` |
| `Guardrail` | `guardrail` | `UMLComponent` |
| `Router` | `router` | `UMLComponent` |
| `Orchestrator` | `orchestrator` | `UMLComponent` |
| `MCPServer` | `mcp-server` | `UMLComponent` |
| `ExternalSystem` | `external-system` | `UMLComponent` |
| `Human` | `human` | `UMLActor` |
| `Prompt` | `prompt` | `UMLArtifact` |
| `Template` | `template` | `UMLArtifact` |
| `Policy` | `policy` | `UMLConstraint` |
| `Runtime` | `runtime` | `UMLNode` |
| `Environment` | `environment` | `UMLPackage` |

- A plain-string `stereotype` (e.g. `"stereotype": "Agent"`) does NOT identify a Knowhere element. It MUST be reported as a legacy or invalid encoding, not interpreted.
- The element name is the UML `name`.

## 4. Properties

- A Knowhere property is a `Tag` in the element's `tags` array. Its `name` is exactly the property identifier from `/specs` (e.g. `mission`, `creativity`, `capabilities`).
- The value is the Tag `value` (string).
- A missing Tag, a Tag without a `value` key (StarUML omits empty values when saving), and a Tag whose `value` is `""` all mean **the property is absent**. Absence leaves the choice to the implementation (MM-014, freedom by omission). It MUST NOT be read as an unknown value to invent.
- Enum properties use Tag `kind` `"enum"`. The allowed values are listed in the Tag `options` (newline-separated), and the authoritative list is in `/specs`.
- `Model.capabilities` (set, Guardian decision SB-6) is a `"string"` Tag holding a canonical comma-separated list:
  - only approved vocabulary values;
  - no whitespace, no duplicates;
  - values in vocabulary order.

  Example: `text,reasoning,tool-calling`. An empty string means absent.
- `Policy` rule text is the UML attribute `specification` of the `UMLConstraint`, not a Tag (PO-002, CO-003).

### Prompt input contract (`PR-004`)

- The optional `declaresInputs` Tag has `kind: "boolean"`. Use the native `checked` field. An omitted `checked` means false. Model elements with an absent or false marker have no Knowhere input contract.
- When `checked` is true, read the directly owned `UMLAttribute` entries of `UMLArtifact.attributes` in order. Resolve each `type.$ref` to a `UMLPrimitiveType` named `String`, `Integer` or `Boolean`. `1`, `1..1` and implicit multiplicity mean required, while `0..1` means optional.
- `mdj-inspect` returns the ordered `inputParameters` array with `id`, `name`, `type` (`string`, `integer`, `boolean`) and `required`. An explicit empty contract yields `[]`. An absent contract omits the key. Resolve contract validation errors before consumption. Views have no bearing on the contract.
- An active contract requires `0.1.0-alpha.2` and a PR-004-capable consumer. The current reader reports `PR-V005` when the declared version cannot represent the contract. Older readers may omit the list and exit successfully despite `VR-V002`. For handoff, use a compatible revision of `mdj-inspect.js --qualify`, require `qualification.accepted: true` and examine the diagnostics.

## 5. Relations

| Encoding | Meaning |
| --- | --- |
| `UMLDependency` with stereotype reference `uses` | `source` uses `target` (RE-002, consumer → supplier) |
| `UMLDependency` with stereotype reference `enforces` | `source` (enforcement mechanism) enforces the `target` `Policy` (RE-005) |
| `UMLDependency` **without stereotype**, `target` = `«Tool»` Interface | `source` requires the Tool (Required Interface, RE-003). This is the encoding produced by StarUML's "Add Required Interface" (source-verified and confirmed experimentally by self-test S12 on 2026-10-07: `"stereotype": null`, owned by `source`). |
| `UMLInterfaceRealization`, `target` = `«Tool»` Interface | `source` provides the Tool (RE-004) |
| `UMLDeployment` | Not a structural relation: see §11. |

Relations are owned by their `source` element (`_parent`). A relation between non-Knowhere elements keeps its plain UML meaning.

## 6. Policy scope (`CO-010`, Guardian decision SB-2)

- The scope of a `Policy` (or any `UMLConstraint`) is `constrainedElements` when that list is non-empty.
- When `constrainedElements` is empty, the owning element (`_parent`) MAY be used as the deterministic fallback scope, unless the owner is not a model element (e.g. the `Project` root). In that case the scope is undefined and MUST be reported.
- A Policy created by the Knowhere extension from an element context has `constrainedElements = [owner]`.

## 7. Verification utility

`node staruml-extension/tools/mdj-inspect.js <file.mdj>` prints the deterministic summary of these rules: elements, properties, relations, policy scope, interactions and validation findings. It is a verification utility, not an export format.

Each validation finding has these fields:
- `rule` and `severity`;
- `element` and `id` (the UML `_id`);
- `activity`, for workflow elements;
- `message`;
- `detail`, when the rule gives element-specific information, such as the flows involved.

`toolCalls` lists the behavioural calls of `«Tool»` operations, for review. It is informative and never a validation finding:
- **workflow**: an Action of kind `callOperation` on an operation of a `«Tool»`;
- **interaction**: a message that is not a reply, sent to a Lifeline typed by a `«Tool»` or whose signature is an operation of a `«Tool»`.

Each entry gives the view, the Activity or Interaction, the element, the `caller` (the element represented by the partition, or the sender's type; `null` if unspecified), the `tool`, the `operation`, and `requiresTool`. `requiresTool` says whether a Requires Tool dependency from the caller to the Tool exists (`null` when the caller is unspecified).

A call without `requiresTool` is NOT an error: a behavioural call does not prove a stable structural dependency (`WF-005`, `IN-001`). Whether the dependency should be modelled is a design review question.

## 8. Interactions (Sequence Diagrams)

The semantics are in [interaction-semantics.md](interaction-semantics.md). Encoding observed in StarUML 7.0.0 ([`examples/interactions/`](../../examples/interactions/README.md)):

| Construct | Encoding |
| --- | --- |
| Scenario | `UMLInteraction`, owned by a `UMLCollaboration` (`_parent`) |
| Participant | Each entry of `UMLInteraction.participants` is a `UMLLifeline`. `represent` → a `UMLAttribute` (the role) owned by the Collaboration (`attributes`). The role's `type` → the existing element (for example the `«Agent»` `UMLComponent`). |
| Message | Each entry of `UMLInteraction.messages` is a `UMLMessage`. `source` and `target` → `UMLLifeline`s. |
| Order | Index in `UMLInteraction.messages`. StarUML keeps this array sorted in diagram order, so geometry is not needed. |
| Kind | `messageSort`. When absent, it means `synchCall`, because StarUML does not write default values. |
| Called operation | `signature` → a `UMLOperation`. For a Tool call, it is owned by the `«Tool»` `UMLInterface`. |

To resolve a participant, follow `message.source` (or `target`) → `UMLLifeline.represent` → `UMLAttribute.type` → element. Then identify the element as in §3.

These patterns are reported as modelling errors and MUST NOT be read as structure:
- a `UMLInteraction` whose `_parent` is a Knowhere element (`IN-V001`);
- a role `UMLAttribute` owned by a Knowhere element (`IN-V002`).

`UMLCombinedFragment` entries in `fragments` are not interpreted (`IN-005`).

## 9. Workflows (Activity Diagrams)

The semantics are in [workflow-semantics.md](workflow-semantics.md). Encoding observed in StarUML 7.0.0 ([`examples/workflows/`](../../examples/workflows/README.md)):

| Construct | Encoding |
| --- | --- |
| Workflow | `UMLActivity`, in its owner's `ownedElements` |
| Nodes | `UMLActivity.nodes`, or `UMLActivityPartition.nodes` when the node belongs to a partition. A partition **owns** its nodes, which is the node's `_parent`. Nested partitions are in `subgroups`. |
| Partitions | `UMLActivity.groups` (`UMLActivityPartition`) |
| Flows | `UMLActivity.edges`: `UMLControlFlow` / `UMLObjectFlow` with `source`, `target` and string `guard` |
| Action kind | `UMLAction.kind`. When absent, it means `opaque`. |
| Operation call | `kind: "callOperation"`; `target` → a `UMLOperation`. For a Tool call, it is owned by the `«Tool»` `UMLInterface`. |
| Behaviour call (`WF-010`, D-CALL-1) | `subactivity` → `UMLActivity`, with `kind` absent / `"opaque"` (set by StarUML when an Activity is dropped on a diagram) or `"callBehavior"`, and no `target`. `kind` alone does not make a call. |
| Triggers | `UMLAction.triggers` → `UMLEvent` (`kind`, `value`) |
| Activity and Action documentation | Native `documentation` string on the model element, including structured Actions and their internal Actions. |

**Inspection.** `mdj-inspect` exposes the original non-blank text as `workflows[].documentation` and `workflows[].nodes[].documentation` on Actions. Missing or whitespace-only text is omitted. The node and edge arrays include elements owned by structured Actions. Their optional `container` identifies the nearest structured owner using the model's containment chain. The inspector reads neither text on views nor the geometry of the diagram. See [how to interpret Documentation](workflow-semantics.md#22-implementation-guidance-in-documentation).

**Partition responsibility (`WF-004`).** StarUML 7 has no `ActivityPartition.represents`. The represented element is stored in the partition's `tags` as:

```json
{ "_type": "Tag", "name": "represents", "kind": "reference", "reference": { "$ref": "<_id of the existing element>" } }
```

- `Tag.reference` is a real model reference, serialized like every UML reference. Resolve it to the element and identify the element as in §3.
- A `represents` Tag of any other kind, a missing or dangling reference, or a reference to a view or diagram means that the partition represents nothing (`WF-V001`).
- The partition `name` MUST NOT be used.

To find the responsible element of a node, follow `node._parent` and its parents up to the first `UMLActivityPartition` with a valid `represents`. If there is none, the performer is unspecified.

**Expected deliverable (`WF-009`).** An Action's expected deliverable is stored in the Action's `tags`, with the same encoding:

```json
{ "_type": "Tag", "name": "outputTemplate", "kind": "reference", "reference": { "$ref": "<_id of a «Template» UMLArtifact>" } }
```

- There is at most one `outputTemplate` Tag. Its target MUST be a `UMLArtifact` with the `«Template»` stereotype (§3). The template content is that Artifact's `documentation` (`TE-003`).
- If there is no Tag, or a `reference` Tag without target, the Action has no template: the deliverable format is free.
- An invalid Tag means the Action has no template, and it MUST be reported (`WF-V013`). Invalid means a `kind` other than `reference` with a non-empty value, a dangling reference, a target that is not a `«Template»`, or several Tags. A value or a name MUST NOT be resolved to a Template.

## 10. State machines

The semantics are in [state-machine-semantics.md](state-machine-semantics.md). Encoding observed in StarUML 7.0.0 ([`examples/state-machines/`](../../examples/state-machines/README.md)):

| Construct | Encoding |
| --- | --- |
| State machine | `UMLStateMachine`, in its owner's `ownedElements`. The owner (`_parent`) is the element whose lifecycle it describes when that owner is a Knowhere element (`SM-002`). |
| Regions | `UMLStateMachine.regions`, and `UMLState.regions` for a composite state |
| States | `UMLRegion.vertices`: `UMLState`, `UMLFinalState`, `UMLPseudostate` (`kind`: `initial`, `choice`, `junction`, …) |
| Transitions | `UMLRegion.transitions`: `UMLTransition` with `source` and `target` (vertices) |
| Triggers | `UMLTransition.triggers` → owned `UMLEvent`. The event is identified by `name`; `kind` is absent for `anyReceive`; `targetOperation` → `UMLOperation` for a call event. |
| Guard | `UMLTransition.guard` (string) |
| Effects | `UMLTransition.effects` → owned behaviours (`UMLOpaqueBehavior`, …), identified by `name` |
| Entry / do / exit | `UMLState.entryActivities`, `doActivities`, `exitActivities` → owned behaviours |
| Transition kind | `kind`. When absent, it means `external`. |

StarUML's transition QuickEdit (`trigger [guard] / effect`) writes these fields: an event per trigger, the guard, and an effect `UMLOpaqueBehavior`. The transition `name` and the displayed label MUST NOT be read as triggers (`SM-V002`).

Owning a State Machine adds no entry to the owner's `attributes`.

## 11. Deployment

The semantics are in [deployment-semantics.md](deployment-semantics.md). Encoding observed in StarUML 7.0.0 ([`examples/deployment/`](../../examples/deployment/README.md)):

| Construct | Encoding |
| --- | --- |
| Environment membership | A `«Runtime»` `UMLNode` whose `_parent` (or an ancestor) is a `«Environment»` `UMLPackage`. Drawing or moving a Runtime inside the Environment's view sets this ownership. |
| Type-level placement (`DP-001`) | `UMLDeployment` with `source` = the Knowhere element itself (for example `«Agent»` `UMLComponent`) and `target` = a `«Runtime»` `UMLNode`. Owned by the source. No stereotype. |
| Occurrence-level placement (`DP-002`) | `UMLDeployment` between a `UMLComponentInstance` (or another `…Instance`) whose `classifier` → the Knowhere element, and a `UMLNodeInstance` whose `classifier` → a `«Runtime»`. |
| Other deployments | Any other `UMLDeployment` (for example a plain `UMLArtifact` → `UMLNode`) keeps its UML meaning (`DP-003`). |

The level is decided from the model only:

- **instance**: both ends are instances, the source classifier is a Knowhere element, and the target classifier is a `«Runtime»`;
- **type**: the source is a Knowhere element and the target is a `«Runtime»`;
- **uml**: anything else.

A `UMLDeployment` is never a Knowhere structural relation (`DP-005`).
