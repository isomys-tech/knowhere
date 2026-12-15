# Known limitations (alpha)

**English** · [Français](../fr/limitations.md)

Knowhere 0.1.0-alpha.2 deliberately leaves the following out. These are known gaps, not hidden ones. Each item refers to the specification that defers it.

## Behaviour

- **Combined fragments** in Sequence diagrams (`alt`, `opt`, `loop`, `par`). StarUML does not record in the model which messages belong to a fragment, so their meaning cannot be recovered reliably. Keep scenarios linear (`IN-005`).
- **Advanced workflows.** Interruptible regions, exception handlers, expansion regions and detailed data typing keep their plain UML meaning, with no Knowhere semantics (`workflow` §4).
- **Advanced state machines.** Fork / join, history, entry / exit points, terminate and sub-machines keep their plain UML meaning. A state behaviour cannot reference an existing workflow defined elsewhere (`state-machine` §3, §6).

## Deployment

- **Strict UML 2.5.** Type-level deployment (element → `«Runtime»`) is a deliberate, documented UML 2.5 deviation (`DP-001`, SB-1). Artifact-based deployment is not a Knowhere mapping (`DP-003`).
- **Out of scope.** Infrastructure topology, networking, Kubernetes / Docker specifics, replicas and autoscaling, secrets and observability.

## Rules and constraints

- **Policy conflicts.** Conflicting Policies are not detected automatically. An implementation AI must report conflicts (`CO-V005`, `CO-008`).
- **Model capabilities.** `MO-V005` (compatibility of a `modelId` with the required capabilities) is not checked automatically.

## Versioning

- **Language version.** `0.1.0-alpha.2` identifies Prompt input contracts. The reader accepts `0.1.0-alpha` for historical models without an active contract.
- **Migration.** No migration exists between language versions yet. Models saved before versioning are reported as unversioned (`VR-V001`). Their author can declare the version with **Tools > Knowhere > Declare Language Version...** once the model conforms.

## Diagrams and tooling

- **Diagram lifecycle.** Diagram statuses are deferred. The approved model scope comes from the validated baseline and handoff.

- **StarUML.**
  - Validation in StarUML's own panel runs only on open / save; use **Tools > Knowhere > Validate Knowhere Model** at any time.
  - A swimlane drawn over existing actions does not capture them: move the actions into it.
  - Removing a guard from the transition QuickEdit text does not clear it: clear the `guard` property.
- **Documentation site.** The bilingual site can be built as static files from `website/`.
- **Not available.** The project does not provide CI/CD workflows or automatic code generation.
