# Workflow (Activity Diagram) experiment — Behavioural stage 2

`support-workflow.mdj` is evidence, not a normative example. It was built by hand in StarUML 7.0.0 on 2026-10-08, starting from `examples/interactions/support-scenario.mdj`.

The Activity Diagram was created on the package `KnowhereAcceptance`. Workflow:

```text
Initial → Validate request → Decision
  [yes] → Merge
  [no]  → Ask customer → Merge
Merge → Agent reasons → Lookup CRM (callOperation CRMLookup::getCustomer) → Request human approval → Decision
  [approve] → Execute → Final
  [reject]  → Final
```

Two swimlanes are drawn: `SupportAgent` and `Approver`.

Observed encoding:

- `UMLActivity` is owned by the package (`ownedElements`). Creating the diagram adds no structural attribute to any element.
- The 12 `UMLControlFlow` are in `UMLActivity.edges`, with `source`, `target` and string `guard` (`yes`, `no`, `approve`, `reject`). The flow graph is fully recoverable from the model.
- `Lookup CRM` is a `UMLAction` with `kind: "callOperation"`, whose `target` is the `UMLOperation` `getCustomer` owned by the `«Tool»` CRMLookup.
- Swimlanes are `UMLActivityPartition` in `UMLActivity.groups`.
  - Membership is in the model: the partition **owns** its nodes (`partition.nodes`).
  - A node is moved into `partition.nodes` when its view is moved into the swimlane on the diagram, or when it is dragged under the partition in the Model Explorer.
  - Drawing a swimlane over existing nodes does **not** move them.
- A partition has only a **name**. Nothing links it to the architectural element responsible for its actions: StarUML has no `represents`.

## `support-workflow-represents.mdj` — responsibility (D-ACT-1)

The same workflow, after **Tools > Knowhere > Set Partition Element...** on both swimlanes. A `«Human» Approver` was added to the architecture.

- Each partition holds a Tag `{"name": "represents", "kind": "reference", "reference": {"$ref": "<id>"}}`.
- The `$ref` of the SupportAgent lane is the `_id` of the existing `«Agent» SupportAgent`. The element is not duplicated, and the lane name is not used.
- `mdj-inspect` gives each node its responsible element: 10 nodes → SupportAgent, "Request human approval" → Approver. It reports 0 errors and 0 warnings, and the 8 structural relations are unchanged.
