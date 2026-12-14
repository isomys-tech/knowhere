# Modelling lifecycles (State Machine Diagrams)

**English** · [Français](../fr/state-machines.md)

A State Machine describes the **states** an element can be in, and the **transitions** between them over time. Knowhere uses plain UML for it, with no Knowhere stereotype. The rules are in [`specs/45-mappings-uml/state-machine.md`](../../specs/45-mappings-uml/state-machine.md).

Use the right diagram for the right question:
- a State Machine shows the states of a lifecycle;
- a [workflow](workflows.md) shows how steps follow each other;
- an [interaction](interactions.md) shows a scenario of exchanged messages.

## Build a lifecycle

1. **Select the element whose lifecycle you describe** in the Model Explorer (for example `«Agent» SupportAgent`), then **Model > Add Diagram > Statechart Diagram**. The State Machine is placed under that element, which means "this is SupportAgent's lifecycle". It adds nothing to the element's structure.
   - To describe the states of something that is not an architectural element (for example a customer request), create the diagram on a **package** instead.
2. Place the states with the Toolbox:
   - **Initial**;
   - **State** (one per lifecycle state);
   - **Final State**;
   - **Choice**, to branch on conditions.

   A state can contain sub-states (composite state).
3. Draw **Transitions**. In the QuickEdit field that opens, type `trigger [guard] / effect`, for example:
   - `requestReceived`
   - `[needsHumanApproval]`
   - `fatalError / logError`

   StarUML stores each part as a model element: an event, a guard, and an effect behaviour. A transition without a trigger fires when the source state completes.
4. **Entry / do / exit behaviour of a state:** select the state, then **Model > Add > Entry Activity** (or Do / Exit Activity), and name it (for example `loadContext`).

Example: [`examples/state-machines/support-agent-lifecycle.mdj`](../../examples/state-machines/README.md):

```text
Initial → Idle
Idle —requestReceived→ Processing          (entry / loadContext)
Processing —analysisDone→ (choice)
   [needsHumanApproval] → WaitingForApproval
   [readyToAnswer]      → Responding
WaitingForApproval —approved→ Responding
WaitingForApproval —rejected / logError→ Rejected
Responding —completed→ Idle
Processing —fatalError / logError→ Failed → Final
```

## What it means

- A State Machine placed under an element is that element's lifecycle. The states belong to that same element, not to a copy of it.
- Triggers, guards and effects count only when they are entered as above. Typing text into the transition **name** carries no meaning, and the validator warns about it.
- A trigger can name a call to an operation, for example a Tool operation (set the event's `targetOperation`).
- A transition or effect is **not** a structural relation. "Processing calls CRMLookup" does not create a `«uses»` or a Required Tool.

## What the validator checks

| Rule | Severity | When |
| --- | --- | --- |
| SM-V001 | Error | A transition has a missing source or target state. |
| SM-V002 | Warning | A transition has a name but no trigger, guard or effect. |

## Not covered yet

- Fork / join, history, entry / exit points, terminate and sub-machines keep their plain UML meaning. Knowhere adds nothing to them yet.
- Linking a state's behaviour to an existing workflow defined elsewhere.
