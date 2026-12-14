# Knowhere

**Brain before muscle — Define the system before building it.**

**Knowhere — An Isomys Project.** Created by Pierre-Philippe Barzin. It provides a UML-first modelling language, a StarUML extension and verification tools for designing agentic systems.

When responsibilities, permissions and decision rules live across prompts, code and configuration, they are hard to review and harder to carry over to another stack. **Model-Based Agentic Systems Engineering** makes a versioned system model the reference for design, review, implementation and verification. It gives architects, engineers and implementation assistants a shared account of what the system must do and which decisions are still open.

**The model is the durable asset. The execution stack should remain replaceable.**

![Structure of the generic Knowhere support system](docs/assets/support-architecture.svg)

## What you can model

- **Structure** — Agents, Models, Tools, MCP servers, Prompts, Templates, Memory, Knowledge Bases and their typed relationships.
- **Behaviour** — Sequence diagrams, activity workflows, tool calls, human approval and state machines.
- **Governance and deployment** — Policies, Guardrails, scope, environments and runtimes.
- **Validation and handoff** — Check the model in StarUML, inspect the saved MDJ with a deterministic CLI and hand a versioned baseline to an implementation team.

## Get started

1. Download or clone this repository. Install **StarUML 7.x** and copy the `staruml-extension` folder into your [StarUML user extensions directory](https://docs.staruml.io/v7/user-guide/managing-extensions/). Check that its `main.js` is one level below that directory, then restart StarUML.
2. Create a **Component Diagram**. In the **Knowhere — Elements** toolbox, draw an **Agent** and set its required `mission` through **Edit Knowhere Properties**.
3. Choose **Tools → Knowhere → Validate Knowhere Model**, review the findings and save the project as an `.mdj` file. See the [complete first-model walkthrough](docs/en/getting-started.md).
4. Open the [example support model](examples/acceptance/knowhere-acceptance.mdj) to explore the same system across structure, interaction, workflow, lifecycle and deployment. The [example guide](examples/acceptance/README.md) explains each view.

Use Node.js 22 LTS for the command-line tools. From the repository root:

```sh
node staruml-extension/tools/mdj-inspect.js examples/acceptance/knowhere-acceptance.mdj
npm --prefix staruml-extension test
node --test tools/implementation-gate.test.js
```

## Alpha status and roadmap

The extension is **0.3.0**. Models declare language version **0.1.0-alpha**, a provisional identifier. The canonical specification documents carry revision **v0.3**. The modelling-to-implementation framework is in active dogfooding on a real software project.

The alpha covers modelling, validation, inspection and model-based implementation guidance. Executing agents and automatically generating an implementation are outside its scope. Sequence combined fragments, migration between language versions and automatic detection of conflicting policies remain open. See [known limitations](docs/en/limitations.md) for experimental mappings and validator coverage.

The roadmap prioritises installation and onboarding, feedback from modelling and dogfooding, and stabilisation of validation and model compatibility. The [modelling procedure](sop/knowhere-modelling-workflow.md) and [implementation contract](sop/implementation-contract-v1.md) are available for early adopters.

## Documentation and feedback

| Resource | Purpose |
| --- | --- |
| [Architecture](docs/en/architecture.md) | How the language, StarUML extension, CLI and handoff fit together |
| [Specifications](specs/00-specification-generale-v0.3.md) and [metamodel](specs/10-metamodele-v0.3.md) | Language definition and modelling rules |
| [User guide](docs/en/getting-started.md) and [AI User Manual](ai-manual/en/README.md) | Modelling and interpreting a saved project |
| [Implementation procedure](sop/knowhere-implementation-workflow.md) | Preparing and qualifying an implementation against a model |
| [Contributing](CONTRIBUTING.md) | Test changes and report bugs, modelling gaps or documentation issues |

Isomys can provide consulting, modelling, audit and implementation services alongside the open language and tooling. See the [MIT License](LICENSE) and [third-party notices](NOTICE.md).
