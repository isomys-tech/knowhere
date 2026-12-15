# Knowhere — Static semantics (AI User Manual)

**English** · [Français](../fr/static-semantics.md)

**Scope:** static (structural) Knowhere constructs (alpha). **Authority:** [`/specs`](../../specs) is canonical. This chapter summarizes it for machine interpretation and cites decision identifiers. On any conflict, `/specs` wins.

This chapter defines **meaning**. How the meaning is serialized in a StarUML `.mdj` file is defined separately in [mdj-encoding.md](mdj-encoding.md).

Keywords MUST, MUST NOT, SHOULD, SHOULD NOT and MAY are normative.

## 1. Interpretation contract

An implementation AI reading a Knowhere model:

- MUST respect every constraint (UML Constraint or Policy) that applies (`CO-*`, `MM-013`).
- MUST preserve the semantics defined by `/specs`.
- SHOULD satisfy preferences and quality intents (for example `behavior`, `creativity`).
- MAY choose any technical mechanism that the model does not impose (`MM-011`).
- MUST NOT turn a preference into an arbitrary hard technical constraint, and MUST NOT ignore a constraint because another choice seems better (`10-metamodele` §18.3).
- MUST report, rather than silently resolve, impossible, contradictory or blocking-ambiguous requirements (`CO-008`, `constraints` §13–14).

**Freedom by omission (`MM-014`).** The absence of an optional property, or of an optional relation, means the implementer chooses. It MUST NOT be read as an error, and MUST NOT be filled with an invented constraint.

**Intent before implementation (`MM-011`, `Q-005`).** Properties express intent and required qualities. Inference parameters (`temperature`, `top_p`, `top_k`, `max_tokens`, `reasoning_effort`) are NOT Knowhere properties (`AG-004`). If a project imposes one, it is expressed as a constraint.

**Views are not semantics (`MM-005`).** Diagrams, positions, colours and shapes carry no meaning. One model element shown in several diagrams is one element.

## 2. Elements

Each element is identified by its UML metaclass **and** its Knowhere stereotype. A stereotype applied to another metaclass is invalid (`*-V001`).

| Concept | Definition (summary) | UML + stereotype | Properties (M = mandatory, O = optional) |
| --- | --- | --- | --- |
| Agent | Software component driven by an AI capability, pursuing a mission, with behavioural or decisional latitude (`AG-006`) | Component `«Agent»` (`AG-001`) | `mission` string M (`AG-002`); `behavior` string O = preference (`AG-003`); `creativity` enum O {low, medium, high}, no default, intent not a parameter (`AG-009`) |
| Model | AI capability usable by components; abstract or concrete (`MO-002`) | Component `«Model»` (`MO-001`) | `capabilities` set O over {text, vision, audio, reasoning, structured-output, tool-calling, embedding, image-generation, video-generation} (`MO-003`); `requirements` string O (`MO-004`); `provider` string O, `modelId` string O = voluntary constraints when set (`MO-005`) |
| Tool | Callable capability (contract), not its server (`TO-002`) | Interface `«Tool»` (`TO-001`) | `capability` string M; detailed contract = UML Operations (`TO-003`) |
| Memory | Dynamic information acquired or modified at run time to influence future behaviour; a role, not a technology (`ME-002`) | Component `«Memory»` (`ME-001`) | `scope` enum O {session, agent, shared}; `persistence` enum O {transient, persistent} |
| KnowledgeBase | Reference knowledge mainly provided to the system (`KB-004`) | Component `«KnowledgeBase»` (`KB-001`) | `contentScope` string M (`KB-002`) |
| DataStore | Technical storage mechanism, distinct from Memory/KnowledgeBase roles (`DS-002`) | Component `«DataStore»` (`DS-001`) | `dataScope` string M (`DS-003`) |
| MCPServer | Component exposing capabilities through MCP; present only when MCP is imposed or documented (`MCP-002`) | Component `«MCPServer»` (`MCP-001`) | none (`MCP-004`) |
| ExternalSystem | System outside the solution's responsibility, not necessarily outside the organisation (`ES-003`) | Component `«ExternalSystem»` (`ES-001`) | none (`ES-002`) |
| Guardrail | Active component that controls an input, output, decision or action to enforce a rule (`GR-002`) | Component `«Guardrail»` (`GR-001`) | `controlObjective` string M |
| Router | Identifiable component whose main responsibility is selecting a destination or path (`RO-001`) | Component `«Router»` | `mission` string M |
| Orchestrator | Runtime component coordinating several components, steps or workflows (`OR-001`) | Component `«Orchestrator»` | `mission` string M |
| Human | Person or human role (`HU-001`) | Actor `«Human»` | none (`HU-002`) |
| Prompt | Instruction artifact with architectural identity; its final text is not required (`PR-002`, `PR-003`) | Artifact `«Prompt»` (`PR-001`) | `intent` string M, `declaresInputs` Boolean O (`PR-004`) |
| Template | Output contract: the structure of a deliverable, NOT a behavioural prompt (`TE-002`). Its content is the UML `documentation`, with two sections that start on the exact lines `## Template` (structure with `{{placeholder}}`s) and `## Placeholders` (meaning of each placeholder: required or optional, constraints) (`TE-003`). It is referenced by `Action.outputTemplate` (workflow-semantics §2.1). | Artifact `«Template»` (`TE-001`) | `documentation` (UML) M |
| Policy | Named, reusable normative rule; a constraint, never a preference (`PO-003`) | Constraint `«Policy»` (`PO-001`) | rule = UML `specification` M (`PO-002`); `category` enum O {security, privacy, safety, compliance, data, performance, availability, cost, business, other} (`CO-006`); `verification` string O (`CO-007`) |
| Runtime | Software execution environment (`RU-001`) | Node `«Runtime»` | `requirements` string O (`RU-002`) |
| Environment | Deployment context grouping deployed elements (`EN-001`) | Package `«Environment»` | `kind` enum O {development, test, staging, production, other} (`EN-002`) |

Interpretation rules:

- An Agent MUST NOT be equated with its Model. The Model MAY change without changing the Agent's identity (`agent` §4.1).
- `provider` and `model` are NOT Agent properties (`AG-005`). An Agent without a Model relation leaves the Model choice free (`AG-008`).
- A Router or Orchestrator that fully meets the Agent definition SHOULD be modelled as an Agent (`RO-003`, `OR-003`). A local decision SHOULD be a UML Decision Node (`RO-002`). A plain sequence of steps is a UML Activity (`OR-002`, `WF-001`).
- A Guardrail is the mechanism and a Policy is the rule. A Policy MAY exist without a Guardrail (`GR-002`, `policy` §4).

- When a Prompt declares an input contract in `0.1.0-alpha.2` (`PR-004`), its implementation MUST respect the declared names, primitive types and cardinalities. A marked Prompt with no attributes has an explicitly empty contract. A missing or false marker leaves the implementation free from any Knowhere input contract. A prompt body is optional. Jinja notation in a provided body does not constrain the target runtime.

## 3. Relations

| Relation | Meaning | Mapping |
| --- | --- | --- |
| uses | The source functionally depends on the target to fulfil its responsibility; direction consumer → supplier (`RE-002`) | UML Dependency stereotyped `«uses»` |
| Required Tool | The source component requires the Tool capability (`RE-003`) | UML Required Interface towards a `«Tool»` Interface |
| Provided Tool | The source provides or implements the Tool (`RE-004`) | UML Interface Realization (or Provided Interface) towards a `«Tool»` Interface |
| enforces | The source mechanism is responsible for enforcing the target Policy; direction mechanism → Policy (`RE-005`) | UML Dependency stereotyped `«enforces»` |
| realization | An implementation realizes a logical component, only when UML realization semantics hold (`relations` §6) | UML Component Realization |
| deployment | The element runs on the target `«Runtime»` (`RE-006`, `DP-001`) | UML Deployment, element → `«Runtime»` (deliberate UML 2.5 deviation, SB-1). See [deployment-semantics.md](deployment-semantics.md). |
| containment | Grouping, for example a Runtime in an Environment (`relations` §10) | UML ownership |

Interpretation rules:

- To consume a Tool, a component SHOULD use the Required Interface rather than `«uses»` (`relations` §3.4). `«uses»` towards a Tool is tolerated with a warning.
- A structural relation describes a stable dependency. A behavioural interaction (message, flow, transition) MUST NOT be converted automatically into a structural relation (`relations` §2.2, matrix §4).
- `connects-to`, `communicatesWith`, `routesTo`, `orchestrates`, `contains`, `runsOn`, `hasModel`, `hasTool` and `hasMemory` are NOT Knowhere relations (`RE-001`, `RE-008`, matrix §3).
- A Human participates through UML behavioural relations, not through a Knowhere structural relation (`relations` §14).
- An MCP Server providing a Tool does not make MCP mandatory for that Tool (`MCP-002`, `TO-004`).
- UML relations that Knowhere does not catalogue keep their plain UML meaning (matrix §1).

## 4. Constraints and Policies

- Every UML Constraint, stereotyped `«Policy»` or not, is normative (`CO-001`, `CO-002`). Its rule is `specification` (`CO-003`).
- Hard constraints use clear normative wording (MUST / MUST NOT, DOIT / NE DOIT PAS) (`CO-004`). SHOULD, "prefer" or "if possible" express a preference, and appear in a constraint only when that nuance is deliberate (`constraints` §4).
- **Scope** (`CO-005`, `CO-010`, Guardian decision SB-2):
  - the scope is the constrained elements;
  - if there are none, the owning element is the fallback scope, unless the owner cannot represent a meaningful model scope;
  - a constraint on a Package or Environment applies to the contained elements to which it is applicable (`CO-009`).
- A constraint MAY impose a technology (`MM-012`, `constraints` §10).
- Detectable conflicts between constraints MUST be reported and MUST NOT be resolved silently (`CO-008`).
- A high-level human-approval requirement MAY be expressed only as a constraint. The implementation MUST then guarantee that approval (`HA-003`, `human-approval` §3).

## 5. Out of scope of this chapter

Behavioural semantics are covered in separate chapters:

- Workflow as UML Activity (see [workflow-semantics.md](workflow-semantics.md));
- Trigger (`TR-*`);
- interactions (see [interaction-semantics.md](interaction-semantics.md));
- state machines (see [state-machine-semantics.md](state-machine-semantics.md));
- the detailed Human Approval workflow.

See `/specs` for their current definitions.
