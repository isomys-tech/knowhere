# Knowhere architecture

A saved StarUML project (`.mdj`) is the model baseline. Each UML diagram shows part of that model. A component can appear in several views while retaining the same identity and references.

| Layer | Responsibility |
| --- | --- |
| [Language specification](../../specs/00-specification-generale-v0.3.md) | Defines the vocabulary, UML mappings and constraints. The [metamodel](../../specs/10-metamodele-v0.3.md) describes the elements and relationships. |
| [StarUML extension](../../staruml-extension/README.md) | Creates UML elements and applies the Knowhere profile. The profile stores stereotypes and tagged values. |
| [Validators and MDJ inspector](../../staruml-extension/tools/mdj-inspect.js) | StarUML and the CLI share the Knowhere validation rules. The inspector loads a saved project, resolves model references and reports semantics and findings as JSON. |
| [Model handoff](../../sop/implementation-contract-v1.md) | Ties the saved model, language version, design decisions and verification evidence to an implementation baseline. The [MDJ encoding guide](../../ai-manual/en/mdj-encoding.md) explains how to recover the semantics. |

![Support workflow showing the agent and approval responsibilities](../assets/support-workflow.svg)

Follow the [support example](../../examples/acceptance/README.md) to see element identities carry from the component diagram into the interaction, workflow, lifecycle and deployment. The deployment model can constrain runtimes when those choices are architecturally significant. Omitted choices leave the implementation team free to select a suitable execution stack.
