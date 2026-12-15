# Knowhere alpha — end-to-end acceptance model

`knowhere-acceptance.mdj` is the reference model of the alpha. One support-agent architecture is used in every view, so the same elements appear in the structure, the interaction, the workflow, the lifecycle and the deployment.

| View | Content |
| --- | --- |
| Language | Knowhere profile declaring `languageVersion = 0.1.0-alpha` |
| Structure | `«Human»` Customer and Approver, `«Agent»` SupportAgent (mission, `creativity=low`), `«Model»` ReasoningModel (`capabilities=text,reasoning,tool-calling`), `«Tool»` CRMLookup (operation `getCustomer`), `«MCPServer»` CRMGateway (provides CRMLookup), `«Memory»` ConversationMemory, `«KnowledgeBase»` ProductDocs, `«DataStore»` SupportStore, `«Guardrail»` PIIFilter `«enforces»` `«Policy»` NoExternalPII (scope: SupportAgent) |
| Interaction | `AnswerQuestionScenario`: Customer → SupportAgent `askQuestion`; SupportAgent → CRMLookup `getCustomer`; SupportAgent → ReasoningModel `reason`; SupportAgent → Customer `answer` (reply) |
| Workflow | `SupportWorkflow`: validate, decide (`yes` / `no`), reason, Lookup CRM (calls `CRMLookup::getCustomer`), request human approval, decide (`approve` / `reject`), execute. Swimlanes represent SupportAgent and Approver. |
| Lifecycle | `SupportAgentLifecycle` of SupportAgent: Idle → Processing (`requestReceived`, entry `loadContext`) → choice (`[needsHumanApproval]` / `[readyToAnswer]`) → … → Failed (`fatalError / logError`) |
| Deployment | `«Environment» Production` (`kind=production`) with `«Runtime» AgentRuntime` (SupportAgent, PIIFilter) and `«Runtime» IntegrationRuntime` (CRMGateway) |

`inspect-output.json` is the output of the deterministic inspector:

```bash
node staruml-extension/tools/mdj-inspect.js examples/acceptance/knowhere-acceptance.mdj
```

It finds 0 errors and 0 warnings, and 8 structural relations. Behaviour and deployment add none. The test `staruml-extension/tests/acceptance.test.js` protects this contract.

## Provenance

Each part was built by hand in StarUML 7.0.0 during the corresponding stage, starting from the same acceptance architecture, so all files share the ids of the architectural elements. The per-stage evidence is in `examples/interactions/`, `examples/workflows/`, `examples/state-machines/` and `examples/deployment/`.

`staruml-extension/tools/compose-acceptance.js` assembles them into this single model, which is then reviewed in StarUML. The tool:

1. starts from the workflow file;
2. grafts the lifecycle and the deployment;
3. declares the language version;
4. renames generic behaviour names (`Activity1` → `SupportWorkflow`, …);
5. checks that ids are unique and every reference resolves.

## Other example files

The reference model above declares the historical language version `0.1.0-alpha` and remains readable. The [Prompt inputs example](../prompt-inputs/README.md) demonstrates `0.1.0-alpha.2`. Other older `.mdj` fixtures may carry a pre-versioning warning (`VR-V001`). `support-workflow.mdj` also demonstrates unbound partitions (`WF-V001`), and `ownership-leak-experiment.mdj` demonstrates invalid interaction ownership (`IN-V001`, `IN-V002`).
