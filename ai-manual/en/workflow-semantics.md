# Knowhere — Workflow semantics (AI User Manual)

**English** · [Français](../fr/workflow-semantics.md)

**Scope:** workflows (UML Activities), behavioural stage 2. **Authority:** [`specs/45-mappings-uml/workflow.md`](../../specs/45-mappings-uml/workflow.md) (decisions `WF-001` to `WF-010`, Guardian decision D-ACT-1). On any conflict, `/specs` wins.

This chapter defines meaning. Serialization is defined in [mdj-encoding.md](mdj-encoding.md) §9.

## 1. Constructs

A workflow is a `UML::Activity` without a Knowhere stereotype (`WF-001`, `WF-002`). Native UML constructs carry the meaning, with no added Knowhere stereotype, property or relation (`WF-003`):

| Construct | Meaning |
| --- | --- |
| `InitialNode` | Start of the workflow. |
| `ActivityFinalNode` | End of the whole workflow. |
| `FlowFinalNode` | End of one flow only. |
| `Action` | A step. Its name describes it, unless it calls an operation or a behaviour. Several incoming `ControlFlow`s are an implicit convergence (§1.1). Several outgoing `ControlFlow`s all start (UML implicit fork). |
| `DecisionNode` + outgoing `ControlFlow.guard` | Exclusive choice. Each guard is the condition of its branch. |
| `MergeNode` | Reunion of alternative branches. Optional in front of an `Action` (§1.1). |
| `ForkNode` / `JoinNode` | Start / synchronisation of parallel branches. A `JoinNode` is the only way to synchronise. |
| `ControlFlow` | "Target follows source." Cycles in the flow graph are loops. |
| `ObjectNode`, pins, `ObjectFlow` | Data passing, with the plain UML meaning. |
| `Action.triggers` | Event that starts or that the step waits for (`TR-001`). |

The workflow MUST be recovered from these model elements and references only. It MUST NOT be derived from coordinates, graphical containment, colours, shapes or visual proximity.

An `Activity` `DataStoreNode` is a behavioural view element. It is NOT the architectural `«DataStore»` (`data-store` §3).

## 1.1 Implicit convergence into an Action (`WF-008`)

Knowhere deliberately departs from UML 2.5 on one point, which is documented: control flows **entering an `Action`**.

| | Canonical UML 2.5 | Knowhere |
| --- | --- | --- |
| Several incoming `ControlFlow`s on an `Action` | Implicit join: the Action waits for a token on **all** of them. | Alternative convergence (implicit OR): the Action MAY start as soon as **one** of them is activated. |
| Successive activations | — | Each incoming activation MAY start a new execution of the Action. |

Rules for an implementation AI:
- Several incoming `ControlFlow`s on an `Action` MUST be interpreted as alternative convergence. They MUST NOT be interpreted as a synchronisation, and the implementation MUST NOT wait for all of them.
- A correction loop that returns directly to an `Action` is valid. The Action runs again at each return.
- Synchronisation exists only where an explicit `JoinNode` is modelled. A `JoinNode` waits for all its incoming branches.
- An explicit `MergeNode` in front of an `Action` means the same as the implicit convergence.
- `ForkNode`s keep their parallel meaning. An `Action` with several outgoing `ControlFlow`s starts all of them (UML implicit fork).
- This convention applies **only** to `ControlFlow`s entering an `Action`. `ObjectFlow`s, pins and every other node keep their UML meaning. It MUST NOT be generalised to other elements.

## 2. Operation and behaviour calls

- An `Action` whose kind is `callOperation` and whose target is an operation of a `«Tool»` means invocation of that Tool operation (`TO-003`). The provider remains an implementation choice unless it is imposed (`TO-004`, `MM-014`).
- An `Action` whose `subactivity` references an Activity invokes that Activity (`WF-010`, D-CALL-1). This holds when its kind is `opaque`, which StarUML sets when an Activity is dropped on a diagram, or `callBehavior`, and when it targets no operation. The kind alone does not make a call.
  - An Action that references both a subactivity and an operation, or a subactivity with another kind, is contradictory (`WF-V015`). An AI MUST report it and MUST NOT pick one reading.
  - A `callOperation` Action without an existing operation (`WF-V014`) invokes nothing identifiable. An AI MUST report it.

## 2.1 Expected deliverable (`WF-009`)

- An `Action` MAY reference the `«Template»` of the deliverable it must produce, through `outputTemplate` (cardinality 0..1, encoding: [mdj-encoding.md](mdj-encoding.md) §9).
- When an Action has a valid `outputTemplate`, its deliverable MUST follow the structure of the Template's `## Template` section, where each `{{placeholder}}` is replaced by content. Placeholders described as required in the `## Placeholders` section MUST be filled. Optional placeholders MAY be omitted. Stated constraints MUST be respected.
- When an Action has no `outputTemplate`, the deliverable format is free (`MM-014`). An AI MUST NOT invent a template constraint.
- An invalid `outputTemplate` (`WF-V013`) MUST be reported. It MUST NOT be resolved by name.
- `outputTemplate` does not change the UML meaning of the Action or the flow of the workflow.

## 2.2 Implementation guidance in Documentation

Read the native UML `documentation` on an Activity for the overall intent and on an Action for that step's intent, expected result or exceptions. Interpret the text in the context of the saved model and the canonical specifications. Explanations, examples and implementation choices remain guidance. Explicit, unambiguous requirements in the approved model should be traced to the affected element and verified at implementation.

Documentation has no executable syntax. It does not create flows, guards, Tool calls, approval authority or a Template binding. Use the explicit constructs for those obligations. When text conflicts with them or leaves a consequential ambiguity, report the discrepancy with the Activity or Action identifier and resolve it through the applicable authority before relying on that behaviour. See [MDJ encoding](mdj-encoding.md#9-workflows-activity-diagrams) for the inspection fields.

## 3. Responsibility (`WF-004`)

- An `ActivityPartition` MAY represent an existing model element (UML `ActivityPartition.represents`). That element is responsible for the nodes the partition contains, including nodes in nested partitions.
- The represented element is identified **only** by the reference, never by the partition name. A partition whose name matches an element but has no reference represents nothing.
- Node membership is the partition's model membership (its nodes), not visual containment.
- A node outside any partition that represents an element has an **unspecified** performer. The implementer MAY choose it (`MM-014`). It MUST NOT be inferred from names or layout.
- A partition that contains nodes but has no valid represented element SHOULD be reported as a warning (`WF-V001`).
- Human participation uses the same mechanism. A partition representing a `«Human»` designates the steps performed by that human role. A human step followed by a decision expresses the Human Approval pattern (`HA-001`, `HA-002`).

## 4. Workflow and structure (`WF-005`)

- Control flows, object flows, operation calls and partition responsibility MUST NOT be interpreted as structural relations. They MUST NOT create, imply or require `«uses»`, a Required Tool or any other dependency (`relations` §2.2 and §11).
- An Activity owned by an element keeps its plain UML meaning (a behaviour owned by that element). It adds no structural feature to it.

## 5. Graph validation (`WF-006`, `WF-007`)

The validator checks the Activity graph on the model only, never on diagram geometry ([`workflow.md`](../../specs/45-mappings-uml/workflow.md) §8).

- **ERROR, UML 2.5 well-formedness:**
  - `WF-V002`: a flow has no resolved source or target.
  - `WF-V003`: a MergeNode does not have exactly one outgoing flow.
  - `WF-V006`: a ForkNode does not have exactly one incoming flow, or a JoinNode does not have exactly one outgoing flow.
  - `WF-V007`: an InitialNode has an incoming flow or a non-control outgoing flow, or a final node has an outgoing flow.
  - `WF-V014`: a `callOperation` Action has no existing target operation (§2).
  - `WF-V015`: a call of another Activity is inconsistent (§2).
  - `WF-V013`: an Action has an invalid `outputTemplate` (§2.1). The same code is a WARN when an `outputTemplate` Tag is put on an element that is not an Action.
- **WARN, valid UML that is almost always unintended:**
  - `WF-V003`: a MergeNode has fewer than 2 incoming flows.
  - `WF-V004`: a DecisionNode does not have exactly 1 incoming flow. A second incoming ObjectFlow is accepted as UML `decisionInputFlow`.
  - `WF-V005`: decision branches are missing, unguarded or have duplicate guards.
  - `WF-V006`: a ForkNode has fewer than 2 outgoing flows, or a JoinNode fewer than 2 incoming flows.
  - `WF-V009`: an Action has several outgoing control flows.
  - `WF-V010`: an element of a drawn Activity is shown in no diagram.
  - `WF-V011`: a heuristic flags a JoinNode fed by alternative branches of one decision, or a MergeNode or an Action fed, through its incoming control flows, by parallel branches of one fork without a JoinNode.
- `WF-V008` is retired by `WF-008`. Several incoming control flows on an Action are a valid implicit convergence (§1.1) and are not reported.

Interpretation rules for an implementation AI:
- The workflow MUST be interpreted with the semantics of §1 and §1.1, including where the validator reports a warning. Incoming control flows on an Action converge (implicit OR). Outgoing control flows from an Action all start (implicit fork). Only a `JoinNode` synchronises.
- An AI MUST NOT silently reinterpret a reported construction. For example, it MUST NOT add a synchronisation that is not modelled where `WF-V011` reports parallel branches converging on an Action. It SHOULD report the warning to the architect as a probable modelling error.
- An element reported by `WF-V010` is part of the model and MUST be interpreted. Its absence from diagrams SHOULD be reported, because the architect may not know it is there.
- `WF-V011` is heuristic. Its absence does NOT prove that the workflow is free of deadlock.

## 6. Not covered

These keep their plain UML meaning, with no additional Knowhere semantics:
- interruptible regions;
- exception handlers;
- expansion regions;
- detailed data typing of object flows.
