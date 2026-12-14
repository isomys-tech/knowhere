# Modelling interactions (Sequence Diagrams)

**English** · [Français](../fr/interactions.md)

A Sequence Diagram shows a **scenario**: who talks to whom, in which order, during one execution. Knowhere uses plain UML for this. There is no Knowhere stereotype, property or relation to learn. The rules are in [`specs/45-mappings-uml/interaction.md`](../../specs/45-mappings-uml/interaction.md).

Interactions describe behaviour. They never change the static architecture described in [Static modelling](static-modeling.md).

## Build a scenario

1. **Create the Sequence Diagram from the containing Package**, not from an architectural element. In StarUML, select the package in the Model Explorer (for example `KnowhereAcceptance`), then use **Model > Add Diagram > Sequence Diagram**. StarUML puts the scenario in a UML Collaboration, which is the required owner.
2. **Add participants by dragging existing elements from the Model Explorer** onto the diagram: Customer, SupportAgent, CRMLookup, ReasoningModel… Each Lifeline then refers to the existing element. Do not create Lifelines from the Toolbox and type their names by hand: that gives participants without architectural identity, and the validator warns about it.
3. **Draw messages** top to bottom with the **Message** tool. The order in the diagram is the order of the scenario, and StarUML stores it in the model.
4. Optionally:
   - **To call a Tool operation:** first add the operation to the Tool (select the Tool, then **Model > Add > Operation**), then pick it in the message's `signature` property.
   - **To set the kind of message:** use `messageSort` (`synchCall` is the default; also `asynchCall`, `asynchSignal`, `reply`, `createMessage`, `deleteMessage`).

Example, using the acceptance architecture (saved in [`examples/interactions/support-scenario.mdj`](../../examples/interactions/support-scenario.mdj)):

| # | From → To | Message | Kind |
| --- | --- | --- | --- |
| 1 | Customer → SupportAgent | `askQuestion` | synchronous call |
| 2 | SupportAgent → CRMLookup | `getCustomer` (operation of the `«Tool»`) | synchronous call |
| 3 | SupportAgent → ReasoningModel | `reason` | synchronous call |
| 4 | SupportAgent → Customer | `answer` | reply |

## What a scenario means

- A participant is an occurrence of the element it refers to. "CRMLookup" in the scenario *is* the `«Tool»` CRMLookup of the architecture.
- A message to a `«Tool»` participant is an invocation of that capability. If the participant is the Tool rather than its provider (for example an MCP Server), the provider remains free for the implementer.
- A message is **not** a structural relation. "SupportAgent calls ReasoningModel" in a scenario does not create, require or replace `SupportAgent «uses» ReasoningModel`. Draw the structural relation in the static view when it is a stable dependency.

## What the validator checks

| Rule | Severity | When |
| --- | --- | --- |
| IN-V001 | Error | The Interaction is owned directly by an architectural element (for example a Sequence Diagram created under SupportAgent). StarUML would then add the Lifeline roles as attributes of that element, which changes the architecture. |
| IN-V002 | Error | A Lifeline role belongs to an architectural element instead of the Collaboration. |
| IN-V003 | Warning | A Lifeline has no typed role (participant without identity). |

To fix IN-V001 or IN-V002, recreate the scenario from the package and delete the stray attributes (such as `Role1`) from the element.

## Not covered yet

- **Combined fragments** (`alt`, `opt`, `loop`, `par`). StarUML does not record which messages belong to which fragment in the model, so Knowhere cannot give them a reliable meaning yet. Keep scenarios linear.
- For deployment, see [Modelling deployment](deployment.md). For workflows and lifecycles, see [Modelling workflows](workflows.md) and [Modelling lifecycles](state-machines.md).
