# State machine experiment — Behavioural stage 3

`support-agent-lifecycle.mdj` is evidence, not a normative example. It was built by hand in StarUML 7.0.0 on 2026-10-08 from `examples/acceptance/knowhere-acceptance.mdj`.

The Statechart Diagram was created **under the element `«Agent» SupportAgent`**. Transitions were entered with the transition QuickEdit (`trigger [guard] / effect`).

Observed encoding:

- `UMLStateMachine` is in SupportAgent's `ownedElements`. SupportAgent's `attributes` stay **empty**: no structural side effect, unlike interactions (`IN-002`).
- One region contains 9 vertices (initial, 6 states, choice, final) and 10 transitions.
- QuickEdit labels became model elements:
  - `requestReceived` → a `UMLEvent` trigger (kind `anyReceive`);
  - `[needsHumanApproval]` → `guard`;
  - `rejected / logError` → a trigger plus an effect `UMLOpaqueBehavior` named `logError`.
- `Processing` has an entry behaviour `loadContext` (`UMLOpaqueBehavior` in `entryActivities`).
- `mdj-inspect`: SupportAgent's lifecycle is recovered with all triggers, guards and effects. There are 0 errors and 0 warnings, and the 8 structural relations are unchanged.

The scenario used `rejected / logError` instead of `rejected / notifyCustomer`. This changes nothing to the evidence.
