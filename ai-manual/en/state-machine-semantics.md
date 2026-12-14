# Knowhere — State machine semantics (AI User Manual)

**English** · [Français](../fr/state-machine-semantics.md)

**Scope:** stateful behaviour (UML State Machines), behavioural stage 3. **Authority:** [`specs/45-mappings-uml/state-machine.md`](../../specs/45-mappings-uml/state-machine.md) (`SM-001` to `SM-004`) and [`trigger.md`](../../specs/45-mappings-uml/trigger.md) (`TR-001`). On any conflict, `/specs` wins.

This chapter defines meaning. Serialization is defined in [mdj-encoding.md](mdj-encoding.md) §10.

## 1. Constructs

Knowhere adds no stereotype, property or relation (`SM-001`). Native UML carries the meaning:

| Construct | Meaning |
| --- | --- |
| `StateMachine` | The allowed states of a lifecycle and the transitions between them over time. |
| `Region` | A set of states and transitions. A composite state owns its own regions. |
| `State` | A stable state of the lifecycle. |
| `FinalState` | End of the region's lifecycle. |
| `Pseudostate` `initial` | Starting point of a region. |
| `Pseudostate` `choice` | Branching on the guards of the outgoing transitions. |
| `Pseudostate` `junction` | Static branching or merging of transitions. |
| `Transition` | Change from source to target. |
| `Transition.triggers` | The events that fire the transition (`TR-001`). |
| `Transition.guard` | The condition that MUST hold for the transition to fire. |
| `Transition.effects` | Behaviour executed when the transition fires. |
| State `entry` / `do` / `exit` behaviours | Behaviour on entering, while in, and on leaving the state. |

Additional rules:
- A transition without a trigger is a completion transition.
- Transition `kind` (`external`, `internal`, `local`) keeps its UML meaning.
- Other pseudostates (fork, join, history, entry/exit points, terminate) and sub-machines keep their UML meaning; Knowhere adds nothing to them.

## 2. Subject of the lifecycle (`SM-002`)

- A State Machine owned by a Knowhere architectural element describes the lifecycle of **that** element. This is the UML context of a behaviour.
- The states and transitions describe the existing element. They MUST NOT be treated as a new element or as a redefinition of its properties (`MM-005`).
- Owning a State Machine adds no structural feature to the element.
- A State Machine owned by a Package does not describe an architectural element's lifecycle. It MAY describe another domain object, identified only by its name and documentation. An AI MUST NOT attach it to an architectural element by name.

## 3. Determinism (`SM-003`)

- Triggers, guards and effects MUST be read from the model elements (events, the guard field, effect behaviours). They MUST NOT be read from the displayed label, the transition name or the diagram geometry.
- The order of transitions in the model has no meaning. Several outgoing transitions of a choice are distinguished by their guards.
- An event is identified by its name. Its kind (`signal`, `call`, `change`, `time`, `anyReceive`) keeps its UML meaning. A call event that references an operation (for example a `«Tool»` operation) designates that call.
- State behaviours and effects are owned behaviours identified by their names. When such a behaviour is an `Activity`, it follows the workflow mapping ([workflow-semantics.md](workflow-semantics.md)).

## 4. Boundaries

- A State Machine describes lifecycle states. It does not replace a workflow (Activity) or an interaction scenario (Interaction). The same steps SHOULD NOT be duplicated across views.
- A State Machine, transition, event, guard or effect MUST NOT be interpreted as a structural relation, and MUST NOT create, imply or require any dependency (`SM-004`, `relations` §2.2 and §11).

## 5. Validation

| Rule | Severity | Meaning |
| --- | --- | --- |
| `SM-V001` | ERROR | A transition with an unresolved source or target is invalid. |
| `SM-V002` | WARNING | A transition with a name but no trigger, guard or effect carries no firing semantics. |
