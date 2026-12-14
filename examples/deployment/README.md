# Deployment — Stage 4

## `support-deployment.mdj` — reference example (Guardian decision SB-1)

Built in StarUML 7.0.0 on 2026-10-08 with the Knowhere Toolbox, from the acceptance architecture:

```text
«Environment» Production (kind = production)
    ├── «Runtime» AgentRuntime        ← SupportAgent, PIIFilter
    └── «Runtime» IntegrationRuntime  ← CRMGateway
```

- Both Runtimes were drawn directly inside the Environment and are owned by it (`_parent = Production`). This confirms the Runtime tool fix.
- The three type-level `UMLDeployment`s go from the existing elements (dragged from the Model Explorer) to their Runtime.
- `support-deployment.inspect.json` (`mdj-inspect` output): 3 deployments of level `type`, each Runtime in `Production`, 0 errors and 0 warnings. The 8 structural relations are unchanged.

## `deployment-options.mdj` — SB-1 experiment evidence

`deployment-options.mdj` is evidence, not a normative example. It was built by hand in StarUML 7.0.0 on 2026-10-08 from `examples/acceptance/knowhere-acceptance.mdj`. It compares the candidate encodings of "an existing Knowhere element runs on a `«Runtime»`".

| Option | What was drawn | Observed encoding | Identity of SupportAgent |
| --- | --- | --- | --- |
| (a) direct | SupportAgent (dragged from the Model Explorer) → Deployment → AgentRuntime | `UMLDeployment` `source` = `«Agent» SupportAgent` (`UMLComponent`), `target` = `«Runtime» AgentRuntime` (`UMLNode`), owned by the Agent | the existing element, referenced; nothing added |
| (c) instances | `supportAgent1 : SupportAgent` → Deployment → `agentRuntime1 : AgentRuntime` | `UMLComponentInstance` (`classifier` → SupportAgent) and `UMLNodeInstance` (`classifier` → AgentRuntime), with a `UMLDeployment` between the instances | referenced through `classifier`; two instances added |
| (b) artifact | `support-agent.pkg` → Deployment → IntegrationRuntime | `UMLArtifact`, plus a `UMLDeployment` to the Node | **not linked**: StarUML 7 has no `Manifestation` |

Environment and Runtime:

- `«Runtime» IntegrationRuntime` was moved into the `«Environment» Production` package view on the diagram. Its owner (`_parent`) became `Production`, so the membership is in the model.
- `«Runtime» AgentRuntime` was created inside the Environment view with the Knowhere Toolbox. It stayed owned by `KnowhereAcceptance`. This was a tooling defect, fixed afterwards: the Runtime tool now uses StarUML's native `container-views` option.
- Deployments create no Knowhere structural relation. The 8 `«uses»` / Tool / `«enforces»` relations are unchanged.
