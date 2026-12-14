# Knowhere — Deployment semantics (AI User Manual)

**English** · [Français](../fr/deployment-semantics.md)

**Scope:** where architectural elements run. **Authority:** [`specs/40-deploiement/deployment.md`](../../specs/40-deploiement/deployment.md) (`DP-001` to `DP-005`, Guardian decision SB-1), [`runtime.md`](../../specs/40-deploiement/runtime.md) and [`environment.md`](../../specs/40-deploiement/environment.md). On any conflict, `/specs` wins.

This chapter defines meaning. Serialization is defined in [mdj-encoding.md](mdj-encoding.md) §11.

## 1. Environment and Runtime

- An `«Environment»` (UML Package) is a deployment context (`EN-001`). It groups its content through UML ownership: a `«Runtime»` owned by an `«Environment»` belongs to that context (`DP-004`).
- An `«Environment»` is NOT an execution target. Nothing runs "on" it.
- A `«Runtime»` (UML Node) is a logical software execution environment (`RU-001`). It is not necessarily a physical machine. Its `requirements` are execution requirements the implementation MUST satisfy when they are stated as requirements (`RU-002`).
- No `contains`, `runsOn` or `deployedOn` relation exists in Knowhere.

## 2. Type-level placement (canonical, `DP-001`)

- A `UML::Deployment` whose source is a Knowhere element and whose target is a `«Runtime»` means: **the element runs on that Runtime**.
- The source is the existing architectural element. A deployment MUST NOT be read as a new or duplicated element.
- An element MAY run on several Runtimes, and a Runtime MAY host several elements.
- **Deliberate UML 2.5 deviation (SB-1).** Strict UML 2.5 deploys artifacts or instances, not components. Knowhere deliberately interprets this direct Deployment as type-level placement. An AI MUST NOT claim that it follows strict UML 2.5 deployment semantics. The exception applies only when the target is a `«Runtime»`.

## 3. Occurrence-level placement (`DP-002`)

- A `UML::Deployment` between an instance whose classifier is a Knowhere element and a node instance whose classifier is a `«Runtime»` means: **this occurrence runs on this Runtime occurrence**.
- The architectural identity is the classifier. The instances describe occurrences of it; they do not define new elements.
- Type-level and occurrence-level placements MUST be kept distinct. An occurrence-level placement MUST NOT be generalised into a type-level one, and the reverse is equally forbidden.
- The absence of instances MUST NOT be read as missing information.

## 4. Other deployments

- Artifact-based deployment is not a Knowhere mapping (`DP-003`). It MUST NOT be used to infer which Knowhere element runs where.
- A UML Deployment that matches neither §2 nor §3 keeps its plain UML meaning, without Knowhere interpretation.

## 5. Boundaries (`DP-005`)

- A deployment MUST NOT be interpreted as `«uses»`, a Required or Provided Tool, a realization, orchestration or any other structural dependency.
- An element with no deployment leaves its runtime free for the implementation (`MM-014`).

## 6. Validation

| Rule | Severity | Meaning |
| --- | --- | --- |
| `DP-V001` | ERROR | A Knowhere element deployed on a target that is not a `«Runtime»`. |
| `DP-V002` | ERROR | A deployment whose target is an `«Environment»`. |
| `DP-V003` | ERROR | A deployment with an unresolved source or target. |
| `DP-V004` | ERROR | An occurrence-level deployment with an unresolved classifier, or a Knowhere instance deployed on an instance that is not a `«Runtime»` instance. |
