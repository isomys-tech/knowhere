# Modelling deployment (where things run)

**English** · [Français](../fr/deployment.md)

Deployment answers one question: **where does each architectural element run?** It does not say what an element depends on or how it is called. The rules are in [`specs/40-deploiement/deployment.md`](../../specs/40-deploiement/deployment.md).

## Concepts

| Concept | UML | Meaning |
| --- | --- | --- |
| **Environment** | Package `«Environment»` | A deployment context (Production, Staging…). It groups its Runtimes. Nothing is deployed *on* an Environment. |
| **Runtime** | Node `«Runtime»` | A software execution environment (container platform, Python runtime, serverless, local model runtime…). It is not necessarily a physical machine. Optional `requirements`. |
| **Deployment** | UML Deployment | "This element runs on this Runtime." |

## Build a deployment view

1. Select the package, then **Model > Add Diagram > Deployment Diagram**.
2. Use **Knowhere — Deployment > Environment** to draw `Production`, with its `kind` set to `production` in **Edit Knowhere Properties...**.
3. Use **Knowhere — Deployment > Runtime** to draw each Runtime **inside** the Environment. A Runtime drawn or moved inside an Environment belongs to it (you can check this in the Model Explorer).
4. **Drag the existing elements** (SupportAgent, PIIFilter, CRMGateway…) from the Model Explorer onto the diagram. Do not create new copies.
5. Draw a **Deployment** (Toolbox **Deployment** group) from each element to its Runtime. An element can be deployed on several Runtimes, and a Runtime can host several elements.

Example (reference model in [`examples/deployment/`](../../examples/deployment/README.md)):

```text
«Environment» Production
    ├── «Runtime» AgentRuntime        ← SupportAgent, PIIFilter
    └── «Runtime» IntegrationRuntime  ← CRMGateway
```

## Type level and occurrence level

- **Default, type level:** draw the Deployment from the architectural element itself to the Runtime. This means "this kind of element runs on this Runtime".
  - Knowhere deliberately uses this direct form. Strict UML 2.5 deploys artifacts or instances, not components, and Knowhere documents this as a narrow, explicit exception. It keeps the architecture at type level and avoids duplicating elements.
- **Occurrence level, only when you need it:** to describe concrete occurrences (for example two named instances in two regions), create a **Component Instance** whose `classifier` is the element, and a **Node Instance** whose `classifier` is the Runtime, then draw the Deployment between the instances.
  - Do not create instances for ordinary deployment.

## What it means

- Deployment says *where* an element runs, and nothing more. It never creates `«uses»`, Requires / Provides Tool or any other dependency. Model those in the static view.
- An element that is not deployed anywhere leaves its runtime free for the implementer (freedom by omission).

## What the validator checks

| Rule | Severity | When |
| --- | --- | --- |
| DP-V001 | Error | A Knowhere element is deployed on something that is not a `«Runtime»`. |
| DP-V002 | Error | Something is deployed on an `«Environment»`. Deploy on a Runtime inside it instead. |
| DP-V003 | Error | A Deployment has a missing source or target. |
| DP-V004 | Error | An occurrence-level Deployment has instances without classifiers, or an instance of a Knowhere element is deployed on an instance that is not a `«Runtime»`. |

Plain UML deployments that do not involve Knowhere elements (for example an artifact on an ordinary Node) keep their UML meaning and are not reported.

## Not covered

Infrastructure topology, networking, Kubernetes / Docker specifics, replicas and autoscaling, secrets, observability and CI/CD.
