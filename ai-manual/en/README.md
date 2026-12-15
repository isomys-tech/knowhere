# Knowhere — AI User Manual

**English** · [Français](../fr/README.md)

This manual lets an AI read, review or implement a Knowhere architecture model. It is written for machine interpretation: explicit rules, stable identifiers, and the normative keywords MUST, MUST NOT, SHOULD and MAY.

The canonical definition of the language is [`/specs`](../../specs). This manual summarizes it and cites decision identifiers (for example `AG-001`). On any conflict, `/specs` wins.

## Current coverage

Knowhere language **0.1.0-alpha.2**, with read support for **0.1.0-alpha**, as implemented by the StarUML extension `ppbarzin.knowhere` 0.4.0. It covers:

- the static (structural) architecture;
- linear interaction scenarios (Sequence Diagrams);
- workflows (Activity Diagrams);
- lifecycles (State Machines);
- deployment (Environments, Runtimes, placement of elements).

## Implementing a validated model

After model validation, use the [implementation procedure](../../sop/knowhere-implementation-workflow.md) and [versioned contract](../../sop/implementation-contract-v1.md). They cover Phase A, construction and qualification in Phase B, including independent review and correction. The AI User Manual remains the interpretation guide for the model.

## Language version

A model declares the Knowhere language version it conforms to in its `Knowhere` profile (`VR-001`, [mdj-encoding.md](mdj-encoding.md) §2). Read it first.

- An unversioned model, or a model declaring a version you do not know, MUST be reported.
- Its conformance MUST NOT be assumed silently.

Deliberate gaps are listed in [`docs/limitations.md`](../../docs/en/limitations.md).

## Reading order

1. [static-semantics.md](static-semantics.md) gives the **meaning** of each element, property, relation and constraint, and the interpretation contract (freedom by omission, intent before implementation, constraints versus preferences).
2. [interaction-semantics.md](interaction-semantics.md) gives the meaning of interaction scenarios (Lifelines, Messages, ordering, Tool invocation), and why they never create structure.
3. [workflow-semantics.md](workflow-semantics.md) gives the meaning of workflows (flow, decisions, Tool calls, swimlane responsibility).
4. [state-machine-semantics.md](state-machine-semantics.md) gives the meaning of lifecycles (states, transitions, triggers, guards, effects, owning element).
5. [deployment-semantics.md](deployment-semantics.md) gives the meaning of Environments, Runtimes and type-level or occurrence-level placement (including the SB-1 deviation).
6. [mdj-encoding.md](mdj-encoding.md) explains **how** those semantics are serialized in a StarUML `.mdj` file, and how to recover them deterministically.

## Verification utility

```bash
node staruml-extension/tools/mdj-inspect.js --qualify <model.mdj>
```

It prints a deterministic JSON summary of a saved model: elements, properties, relations, Policy scope, interactions with ordered messages, workflows with responsible elements, state machines with their subject, deployments with their level, and validation findings. [`examples/acceptance/`](../../examples/acceptance/README.md) contains the end-to-end acceptance model (structure, interaction, workflow, lifecycle, deployment) and its output.
