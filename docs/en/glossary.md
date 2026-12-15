# Knowhere glossary

**English** · [Français](../fr/glossary.md)

Concept and property names match StarUML and the `.mdj` model. This glossary explains those names and links to the specification or guide that governs each term.

## Structural elements

| Term | Meaning in Knowhere and properties to read |
| --- | --- |
| [Agent](../../specs/20-composants/agent.md) | A component with a mission that uses an AI capability and has discretion over decisions. `mission` describes its role, `behavior` its behavioural preferences and `creativity` its desired level of creativity. |
| [Model](../../specs/20-composants/model.md) | An AI capability used by the system. `capabilities` lists explicit capabilities, `requirements` describes requirements, and `provider` / `modelId` identify a provider and model when specified. |
| [Tool](../../specs/20-composants/tool.md) | A UML Interface for a callable capability. `capability` describes the service. UML operations carry the call signatures. |
| [Memory](../../specs/20-composants/memory.md) | The ability to retain and retrieve information acquired at runtime to influence future behaviour. `scope` denotes its reach and `persistence` the expected retention. These are independent properties. |
| [Knowledge Base](../../specs/20-composants/knowledge-base.md) | A source of knowledge that can be consulted. `contentScope` describes what it covers, such as authoritative product documentation. |
| [Data Store](../../specs/20-composants/data-store.md) | An architecturally significant storage component. `dataScope` identifies the data it stores. |
| [Guardrail](../../specs/20-composants/guardrail.md) | A component that applies a control. `controlObjective` states the objective. The `«enforces»` relation identifies a Policy it implements. |
| [Policy](../../specs/35-regles/policy.md) | A UML Constraint expressing a mandatory rule. `specification` states it, `category` classifies it, and `verification` describes how to check it when supplied. Scope comes from the constrained elements or the owner fallback defined in the specification. |
| [Router](../../specs/20-composants/router.md) | A component that selects a destination or treatment. `mission` describes the routing role. A local decision within an Activity can use a Decision Node. |
| [Orchestrator](../../specs/20-composants/orchestrator.md) | A coordination component when that responsibility deserves an architectural identity. `mission` describes what it coordinates. |
| [MCP Server](../../specs/20-composants/mcp-server.md) | A provider component that exposes Tools through the Model Context Protocol (MCP). Its Tools are identified by their relations to the server. |
| [External System](../../specs/20-composants/external-system.md) | A system outside the design boundary that participates in an interaction or provides a service. |
| [Human](../../specs/25-acteurs/human.md) | A UML Actor representing a human role, such as a user or decision authority. |
| [Prompt](../../specs/30-artifacts/prompt.md) | An instruction artifact whose `intent` states its purpose. The final body is optional. In `0.1.0-alpha.2`, `declaresInputs` can activate a contract defined by owned UML attributes. |
| [Template](../../specs/30-artifacts/template.md) | An artifact that defines the shape of a deliverable. Its documentation carries the reference content. An Action can refer to it through `outputTemplate`. |
| [Runtime](../../specs/40-deploiement/runtime.md) | A UML Node representing a software execution environment. `requirements` describes its constraints. |
| [Environment](../../specs/40-deploiement/environment.md) | A UML Package grouping a deployment context. `kind` can identify its purpose, such as `test` or `production`. |

### Reading Memory and Prompt properties

- **`Memory.scope`** — `session` limits memory to a conversation, session or run. `agent` associates it with one Agent beyond a session. `shared` allows components or Agents to share it.
- **`Memory.persistence`** — `transient` means memory ends with the relevant execution context. `persistent` means it must survive that context. The implementation chooses storage technology where the model leaves it open. [Memory specification](../../specs/20-composants/memory.md#3-propriétés)
- **`Prompt.declaresInputs`** — An absent or false marker leaves the contract open. True with zero attributes means an explicitly empty contract. True with attributes declares their input names and types. UML multiplicity `1` makes an input required and `0..1` allows it to be omitted. [Prompt specification](../../specs/30-artifacts/prompt.md#3-propriétés)

## Relations, behaviour and handoff

| Term | Meaning in Knowhere |
| --- | --- |
| [Model, view, stereotype and Tag](../../specs/10-metamodele-v0.3.md) | The UML model holds identities, properties and relations. A diagram presents views of those same elements. A profile stereotype identifies a Knowhere concept. A Tag carries a property or reference according to the approved encoding. |
| [Constraint, preference and freedom by omission](static-modeling.md) | A constraint must be satisfied. A preference expresses a desired quality. Omitting an optional property leaves the decision to the implementation as specified. |
| [Uses, Requires Tool, Provides Tool and Enforces](../../specs/60-relations/relations.md) | `«uses»` represents a usage dependency. **Requires Tool** states the need for a Tool. **Provides Tool** relates a provider to the UML Tool it realizes. `«enforces»` relates a Guardrail to the Policy it applies. |
| [Interaction and Collaboration](interactions.md) | An Interaction describes ordered exchanges between participants. The Collaboration and its typed roles connect participants to model elements. |
| [Activity, Action, partition and guard](workflows.md) | An Activity expresses a constrained flow. An Action is a step. A partition can identify its responsible element through `represents`. A guard conditions passage along a flow. |
| [State machine, transition and trigger](state-machines.md) | A state machine describes an element’s lifecycle. A transition relates two states. Its trigger identifies the relevant event and its guard states a condition. |
| [Deployment](deployment.md) | The model associates deployed elements with execution targets at the prescribed UML level. |
| [Baseline and handoff](../../sop/knowhere-modelling-workflow.md#12-handoff-vers-limplementation-ai) | A baseline is the validated model revision identified by its digest. Handoff passes that reference, the language version and applicable decisions to the Implementation AI. |
| [Development Provider and Target Runtime](../../sop/implementation-contract-v1.md#environnements-et-cible-de-production) | The Development Provider supplies the Implementation AI’s working environment. The Target Runtime runs the delivered system. |
| [`.mdj`, language profile and `mdj-inspect`](../../ai-manual/en/mdj-encoding.md) | A `.mdj` file is a StarUML project. Its Knowhere profile declares the language version. The inspector resolves references and reads model elements, contracts and diagnostics offline. |

## Deferred topics

Sequence Combined Fragments (`alt`, `opt`, `loop`, `par`) and diagram lifecycle statuses (`DRAFT`, `ACTIVE`, `ARCHIVED`) are deferred. In this alpha, use [workflows](workflows.md) for control flow and the validated baseline to define the approved model scope. See the [alpha limitations](limitations.md).
