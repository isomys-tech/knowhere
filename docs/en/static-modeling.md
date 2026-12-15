# Static modelling with Knowhere

**English** · [Français](../fr/static-modeling.md)

This page is the human reference for the **static (structural) view** of an agentic system in Knowhere (alpha). The normative definitions live in [`/specs`](../../specs). Each section below links to its source.

Behavioural modelling is covered separately: linear interaction scenarios are described in [Modelling interactions](interactions.md). Workflows are described in [Modelling workflows](workflows.md), and lifecycles in [Modelling lifecycles](state-machines.md).

See the [glossary](glossary.md) to look up a concept or property.

## Two principles to keep in mind

**Intent before implementation** (`MM-011`). Describe what the system must do and which qualities it must have, not how to configure it. `creativity = high` is a Knowhere property; `temperature = 0.8` is not.

**Freedom by omission** (`MM-014`). An optional property you leave empty is not an error and not a "TODO". It means the implementer (human or AI) may choose. A Model with no `provider` lets the implementer pick one. Set a value only when you mean to impose it.

Related to both: a **constraint** (Policy or UML Constraint) MUST be respected, while a **preference** such as `behavior` or `creativity` SHOULD be satisfied (`MM-013`).

## The running example

All sections use the acceptance architecture shipped in [`examples/acceptance/`](../../examples/acceptance/README.md):

```text
«Human» Customer
«Agent» SupportAgent            mission = "Answer customer support requests…", creativity = low
   requires «Tool» CRMLookup
   «uses» «Model» ReasoningModel        capabilities = text, reasoning, tool-calling
   «uses» «Memory» ConversationMemory   scope = session, persistence = persistent
   «uses» «KnowledgeBase» ProductDocs   contentScope = "Official product documentation…"
«MCPServer» CRMGateway  provides CRMLookup
ConversationMemory «uses» «DataStore» SupportStore
ProductDocs        «uses» SupportStore
«Guardrail» PIIFilter «enforces» «Policy» NoExternalPII   (constrains SupportAgent)
```

## Elements

In the table, **bold** properties are mandatory and all others are optional. The UML column shows the element StarUML creates for you and its stereotype.

| Element | UML + stereotype | Properties | Use it for | Spec |
| --- | --- | --- | --- | --- |
| **Agent** | Component `«Agent»` | **`mission`** (text), `behavior` (text), `creativity` (`low` / `medium` / `high`) | A software unit driven by AI that pursues a mission and has some decision latitude. A component that only calls a fixed prompt is not necessarily an Agent. | [agent](../../specs/20-composants/agent.md) |
| **Model** | Component `«Model»` | `capabilities` (several of `text`, `vision`, `audio`, `reasoning`, `structured-output`, `tool-calling`, `embedding`, `image-generation`, `video-generation`), `requirements`, `provider`, `modelId` | An AI capability. It can stay abstract (capabilities only) or impose a technology (`provider`, `modelId`). | [model](../../specs/20-composants/model.md) |
| **Tool** | Interface `«Tool»` | **`capability`** (text) | A callable capability (search, read, write, act). It is the *contract*, not the server that implements it. Detailed operations use normal UML operations. | [tool](../../specs/20-composants/tool.md) |
| **Memory** | Component `«Memory»` | `scope` (`session` / `agent` / `shared`), `persistence` (`transient` / `persistent`) | Information acquired during execution that influences future behaviour. | [memory](../../specs/20-composants/memory.md) |
| **Knowledge Base** | Component `«KnowledgeBase»` | **`contentScope`** (text) | Reference knowledge mainly provided *to* the system. | [knowledge-base](../../specs/20-composants/knowledge-base.md) |
| **Data Store** | Component `«DataStore»` | **`dataScope`** (text) | A storage mechanism. A Memory or a Knowledge Base can be realised by a Data Store. | [data-store](../../specs/20-composants/data-store.md) |
| **MCP Server** | Component `«MCPServer»` | — | Use only when you want to impose or document MCP. It provides Tools. | [mcp-server](../../specs/20-composants/mcp-server.md) |
| **External System** | Component `«ExternalSystem»` | — | A system outside the responsibility of the modelled solution (ERP, CRM, SaaS…). | [external-system](../../specs/20-composants/external-system.md) |
| **Guardrail** | Component `«Guardrail»` | **`controlObjective`** (text) | An active component that checks or enforces a rule. Create one only when it exists architecturally; a rule alone is a Policy. | [guardrail](../../specs/20-composants/guardrail.md) |
| **Router** | Component `«Router»` | **`mission`** (text) | A reusable, identifiable routing component. For a local decision, prefer a UML Decision Node; for an AI router with decision latitude, prefer an Agent. | [router](../../specs/20-composants/router.md) |
| **Orchestrator** | Component `«Orchestrator»` | **`mission`** (text) | A runtime component that coordinates execution. A plain sequence of steps is an Activity, not an Orchestrator; an AI orchestrator should preferably be an Agent. | [orchestrator](../../specs/20-composants/orchestrator.md) |
| **Human** | Actor `«Human»` | — | A person or human role. | [human](../../specs/25-acteurs/human.md) |
| **Prompt** | Artifact `«Prompt»` | **`intent`** (text) | A prompt that is itself an architectural artifact (reused, versioned, imposed, audited). Its final text is not required. | [prompt](../../specs/30-artifacts/prompt.md) |
| **Template** | Artifact `«Template»` | **Documentation** (UML) | The expected structure of a deliverable (an output contract, not a prompt). Write its Documentation in two sections: a line `## Template` followed by the structure with `{{placeholders}}`, then a line `## Placeholders` followed by what each placeholder means, whether it is required or optional, and any constraints. Link it to the Actions that must produce it ([Modelling workflows](workflows.md)). | [template](../../specs/30-artifacts/template.md) |
| **Policy** | Constraint `«Policy»` | **`specification`** (the rule, UML), `category` (`security`, `privacy`, `safety`, `compliance`, `data`, `performance`, `availability`, `cost`, `business`, `other`), `verification` (text) | A named, reusable normative rule. | [policy](../../specs/35-regles/policy.md), [constraints](../../specs/65-contraintes/constraints.md) |
| **Runtime** | Node `«Runtime»` | `requirements` (text) | A software execution environment (container, serverless platform, local model runtime…). | [runtime](../../specs/40-deploiement/runtime.md) |
| **Environment** | Package `«Environment»` | `kind` (`development`, `test`, `staging`, `production`, `other`) | A deployment context grouping Runtimes and other deployed elements. | [environment](../../specs/40-deploiement/environment.md) |

An External System, MCP Server or Human needs nothing more than a name. Knowhere does not ask for descriptive properties without architectural value (`ES-002`, `MCP-004`, `HU-002`).

### Declaring Prompt inputs

Select the Prompt and open **Tools > Knowhere > Edit Knowhere Properties…**. Enable **Declare Prompt inputs** to use all directly owned UML attributes as inputs. Review any existing attributes if you enable it on an existing Prompt. Use **Add Prompt Parameter…** to create a named input with a `String`, `Integer` or `Boolean` UML type. Choose `1` for a required input and `0..1` for an optional input. Edit the attribute in the StarUML Property Editor or remove it in the Model Explorer.

New views of an explicitly declared Prompt show the native attributes compartment by default. On an existing view, clear **Suppress Attributes** and enable **Show Multiplicity** in its style settings to see the contract. Toggle **Suppress Attributes** to hide it again. The Prompt body is optional. See the [example model](../../examples/prompt-inputs/README.md).

## Relations

Knowhere reuses UML relations and adds a stereotype only where UML alone is not precise enough ([relations](../../specs/60-relations/relations.md), [matrix](../../specs/60-relations/relation-matrix.md)).

| Relation | UML | Direction | Typical use |
| --- | --- | --- | --- |
| **uses** | Dependency `«uses»` | consumer → supplier | Agent → Model / Memory / Knowledge Base / Prompt; Memory or Knowledge Base → Data Store; Guardrail → Model; Router → Agent / Model; Orchestrator → Agent |
| **Requires Tool** | Dependency to the Tool (UML Required Interface) | component → Tool | Agent / Guardrail / Orchestrator → Tool |
| **Provides Tool** | Interface Realization | provider → Tool | MCP Server / External System → Tool |
| **enforces** | Dependency `«enforces»` | mechanism → Policy | Guardrail → Policy |

Guidelines:

- To use a Tool, prefer **Requires Tool** over `«uses»`. The validator warns about `«uses»` towards a Tool.
- Draw a structural relation only for a stable architectural dependency. That "Agent A calls Agent B" in one scenario belongs to behavioural modelling.
- Knowhere has no generic `connects-to`, `communicatesWith`, `routesTo`, `orchestrates`, `contains`, `runsOn`, `hasModel`, `hasTool` or `hasMemory`.
- A Human takes part through UML behaviour (Use Case association, interactions), not through a structural Knowhere relation.
- **Containment** uses UML ownership. For example, put a Runtime inside an Environment in the Model Explorer.
- **Deployment** uses UML Deployment from the element to a `«Runtime»`: see [Modelling deployment](deployment.md).

## Constraints and Policies

- A **Policy** is a UML Constraint stereotyped `«Policy»`. Its rule is the Constraint **specification**. Write it with MUST / MUST NOT (or DOIT / NE DOIT PAS), for example: "Personal data MUST NOT be transmitted to a service outside the organisation."
- A plain **UML Constraint** is just as binding. Use it for a local, project-specific rule that does not need a name (`CO-002`).
- **Scope:** a Policy applies to its *constrained elements*. If that list is empty, it applies to the element that owns the Policy. A Policy on a Package or an Environment applies to the elements it contains when relevant (`CO-009`).
- A Policy does not require a Guardrail. When a Guardrail is responsible for it, draw Guardrail `«enforces»` Policy.
- A technology choice can itself be a constraint, for example "The system MUST use provider X" (`MM-012`).
- A high-level human-approval requirement can be expressed as a Policy, for example "Any expense above 1,000 EUR MUST be approved by a human" (`HA-003`). The detailed approval workflow is behavioural modelling.

## What the validator checks

**Tools > Knowhere > Validate Knowhere Model**, and the StarUML Validation panel on open/save, report:

- the stereotype applied to the wrong UML element;
- missing names;
- missing mandatory properties;
- enum values outside the allowed list;
- `capabilities` values that are unknown or out of canonical order;
- `«enforces»` that does not target a Policy;
- a Provides Tool that does not target an Interface;
- a Constraint without a specification or with an undefined scope;
- a `«Template»` without Documentation (error, `TE-V003`), or whose Documentation lacks the `## Template` and `## Placeholders` lines in this order (warning, `TE-V004`);
- old plain-text stereotypes;
- a reference to an element missing from the file (`KH-V001`). This only happens when a `.mdj` was edited outside StarUML, so check such a file with `mdj-inspect` before opening it: StarUML silently drops these references.

It deliberately does **not** forbid UML usage that Knowhere does not catalogue.

## Not covered by the static view

- Lifecycles (UML State Machines) are covered separately: see [Modelling lifecycles](state-machines.md).
- Workflows (UML Activity, including triggers and the Human Approval pattern) are covered separately: see [Modelling workflows](workflows.md).
- Interaction scenarios (Sequence diagrams) are covered separately: see [Modelling interactions](interactions.md).
- Policy conflict detection.
- Identification of the language version inside a model.
