# Modelling workflows (Activity Diagrams)

**English** · [Français](../fr/workflows.md)

A workflow describes the steps, decisions and responsibilities of a process. Knowhere uses a plain UML Activity for it, with no Knowhere stereotype. The rules are in [`specs/45-mappings-uml/workflow.md`](../../specs/45-mappings-uml/workflow.md).

A workflow describes behaviour. It never changes the static architecture described in [Static modelling](static-modeling.md).

## Build a workflow

1. Select the containing **package** in the Model Explorer, then **Model > Add Diagram > Activity Diagram**.
2. Use the **Activities** Toolbox:

   | You need | Use |
   | --- | --- |
   | Start / end | **Initial** / **Final** (or **Flow Final** to end one branch only) |
   | A step | **Action** (its name describes the step) |
   | A decision and its merge | **Decision** / **Merge** |
   | Several paths leading to the same step | draw each flow directly into the **Action**; a **Merge** is optional |
   | Parallel branches, then wait for all of them | **Fork** / **Join**; only a Join synchronises |
   | Order | **Control Flow** between nodes; for a loop (for example a correction loop), draw a flow back to an earlier node, directly into the Action if you want |
   | A branch condition | the `guard` of the flow leaving a Decision (for example `yes`, `no`, `approve`) |

3. **To call a Tool:** select the Action, set `kind` = `callOperation`, and set `target` to the Tool operation (for example `CRMLookup::getCustomer`). Add the operation to the Tool first if needed (select the Tool, then **Model > Add > Operation**).

   **To call another workflow:** drag its Activity from the Model Explorer onto the diagram. StarUML creates an Action that calls it (`subactivity`), shown as "name:Activity". Its kind can stay `opaque`.
4. **To show who does what:**
   1. Add a **Swimlane** per responsible element.
   2. Select the swimlane, then choose **Tools > Knowhere > Set Partition Element...** (also in the diagram's context menu), and pick the existing element: an `«Agent»`, a `«Human»`, …

   The swimlane name is only a label. The link to the element is what counts.
5. **Put each node in its swimlane.** Move the node into the swimlane on the diagram, or drag it under the swimlane in the Model Explorer. Drawing a swimlane over existing nodes does **not** put them inside it.
6. **To standardise what a step produces (optional):**
   1. Create a `«Template»` with **Knowhere — Elements > Template** in a Component or Class diagram, and write its Documentation ([Static modelling](static-modeling.md)).
   2. Select the Action, then choose **Tools > Knowhere > Edit Knowhere Properties...** and pick the Template in **outputTemplate**. You can also use **Set Output Template...**, which is in the Tools menu and in the diagram's context menu. To remove the template, choose `(none)` or use **Clear Output Template**.

   Example: "Définir la mission" → `TemplateExpressionInitialeMission`. The same dialog shows which template an Action uses.

## Document the workflow and its steps

Describe the purpose of the workflow in the Activity’s **Documentation** and the intent, expected result or exception of a step in the Action’s **Documentation**. Write on the model element. The saved `.mdj` then carries the text, and `mdj-inspect` can expose it for implementation. Keep responsibilities, guards, calls and Templates in their explicit UML or Knowhere constructs. If notes conflict with those constructs, resolve the discrepancy before implementation.

## Example

The support workflow of the acceptance architecture ([`examples/workflows/`](../../examples/workflows/README.md)):

```text
Start → Validate request → [information sufficient?]
   yes → (merge)      no → Ask customer → (merge)
(merge) → Agent reasons → Lookup CRM (calls CRMLookup::getCustomer) → Request human approval → [decision]
   approve → Execute → End      reject → End
```

Swimlanes:
- **SupportAgent**: represents `«Agent» SupportAgent`;
- **Approver**: represents a `«Human»` approver, and contains "Request human approval".

This is the Human Approval pattern: a human step followed by a decision. No special component is needed.

## What it means

- A node in a swimlane that represents an element is performed by that element.
- A node outside any such swimlane has an **unspecified** performer: the implementer chooses.
- An action that calls a Tool operation invokes that Tool capability. The provider stays free unless you impose it.
- **Several flows into an Action are alternatives.** The Action starts as soon as one of them arrives, and runs again each time another one arrives, for example at each return of a correction loop. No Merge is needed.
  - This is a deliberate Knowhere convention. Strict UML 2.5 would make the Action wait for all of its incoming flows.
  - To wait for several parallel branches, draw an explicit **Join**. The convention applies only to control flows entering an Action ([`workflow.md`](../../specs/45-mappings-uml/workflow.md) §4.1).
- A workflow step is **not** a structural relation. "Agent reasons, then Lookup CRM" does not create or require any `«uses»` or Required Tool. Model stable dependencies in the static view.
- **An Action with an output template** must produce a deliverable that follows the template's structure, with its required placeholders filled. Without a template, the deliverable format is free. An Action has at most one template, and a template can be used by several Actions.

## What the validator checks

| Rule | Severity | When |
| --- | --- | --- |
| WF-V001 | Warning | A swimlane contains nodes but does not reference a valid element. Use **Set Partition Element...**. |
| WF-V002 | Error | A flow has no source or target. Reconnect it, or remove it with **Edit > Delete from Model**. |
| WF-V003 | Error | A **Merge** does not have exactly one outgoing flow. To branch, use a **Decision**. |
| WF-V003 | Warning | A Merge has fewer than two incoming flows: a branch is probably not connected. |
| WF-V004 | Warning | A **Decision** has several incoming flows, so it is also used as a merge. Add a Merge before it. A second incoming object flow (decision input) is accepted. |
| WF-V005 | Warning | Decision branches are not distinguishable: fewer than two outgoing flows, a flow without `guard`, or two identical guards (`else` is accepted). |
| WF-V006 | Error | A **Fork** does not have exactly one incoming flow, or a **Join** does not have exactly one outgoing flow. |
| WF-V006 | Warning | A Fork has fewer than two outgoing flows, or a Join fewer than two incoming flows: a branch is probably not connected. |
| WF-V007 | Error | An **Initial** node has an incoming flow (or an outgoing flow that is not a Control Flow), or a **Final** node has an outgoing flow. |
| WF-V009 | Warning | An Action has several outgoing control flows. In UML they **all** start in parallel, and guards do not make it a decision. Use a **Decision**, or an explicit **Fork**. |
| WF-V010 | Warning | A workflow element appears in no diagram. **Edit > Delete** removes only the view: the element stays in the model and still defines the workflow. Show it again, or remove it with **Edit > Delete from Model**. |
| WF-V011 | Warning | Suspicious synchronisation (heuristic). Either a Join waits for alternative branches of one Decision (probable deadlock: use a Merge), or a Merge or an Action receives parallel branches of one Fork without a Join (what follows runs once per branch: add a Join to wait for all of them). No warning does not prove the absence of deadlock. |
| WF-V014 | Error | An Action of kind `callOperation` has no target operation, typically because the operation was deleted from its Tool. Select the operation again, or change the kind. |
| WF-V015 | Error | Inconsistent call of another workflow. The Action calls a sub-activity while it also targets an operation or has another kind, or it is a `callBehavior` Action without a sub-activity. An Action calling a sub-activity with kind `opaque` is correct. |
| WF-V013 | Error | Invalid output template on an Action. The reference is broken, it points to something that is not a `«Template»`, there are several templates, or a name was typed in place of a reference. Fix it with **Edit Knowhere Properties...**. |
| WF-V013 | Warning | An `outputTemplate` Tag is set on something that is not an Action. It is ignored. |

The validator only reports: it never deletes or fixes anything. Each result gives the Activity, the element, its UML id and the details of the problem, for example the flows involved.

## Not covered yet

- Interruptible regions, exception handlers and expansion regions.
- Detailed data modelling of object flows. Object nodes and object flows keep their plain UML meaning.
- For lifecycles and deployment, see [Modelling lifecycles](state-machines.md) and [Modelling deployment](deployment.md).
