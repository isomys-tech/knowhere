# Interaction (Sequence Diagram) experiments — Behavioural MVP stage 1

These are evidence files, not normative examples. Both were built by hand in StarUML 7.0.0 on 2026-10-08 from `examples/acceptance/knowhere-acceptance.mdj`.

## `support-scenario.mdj` — experiment 1

The Sequence Diagram was created on the **package** `KnowhereAcceptance`. Customer, SupportAgent, CRMLookup and ReasoningModel were dragged from the Model Explorer.

| # | Message | From → To | Observed encoding |
| --- | --- | --- | --- |
| 0 | `askQuestion` | Customer «Human» → SupportAgent «Agent» | `UMLMessage`, `messageSort` absent (default `synchCall`) |
| 1 | signature `getCustomer` | SupportAgent → CRMLookup «Tool» | `signature` → `UMLOperation` owned by the `«Tool»` Interface |
| 2 | `reason` | SupportAgent → ReasoningModel «Model» | `UMLMessage` |
| 3 | `answer` | SupportAgent → Customer | `messageSort: "reply"` |

Observations:

- StarUML created `UMLCollaboration` > `UMLInteraction` under the package.
- Each `UMLLifeline.represent` is a role (`UMLAttribute`) owned by the Collaboration, whose `type` **references the existing Knowhere element**. There is no duplicated architectural identity.
- `UMLInteraction.messages` order equals the top-to-bottom diagram order. StarUML keeps this array sorted from the message positions (`UMLSeqMessageView.regulateSequenceNumber`).
- `mdj-inspect` output is unchanged (10 elements, 8 relations, 0 errors): **no structural relation was created** by the interaction.

## `ownership-leak-experiment.mdj` — experiment 2

A Sequence Diagram was created **under the element `SupportAgent`**, and CRMLookup was dragged onto it.

StarUML placed the `UMLInteraction` inside SupportAgent and added a role attribute **`Role1 : CRMLookup` to SupportAgent's `attributes`**. In UML, that is a structural feature of the Agent. Drawing a scenario in that place therefore changes the static model.
