# Knowhere

**Alpha** · [MIT License](LICENSE) · [Changelog](CHANGELOG.md)

**English** · [Français](README.fr.md)

Knowhere is an open-source toolkit for **Model-Based Agentic Systems Engineering (MBASE)**. It combines a UML-first modelling language, a StarUML extension and verification tools for designing agentic systems.

![Knowhere illustration showing UML views connected to agents, tools and data](docs/assets/Knowhere_UML-neo-systèmes-agentiques.png)

**Brain before muscle — Define the system before building it.**

## From MBSE to MBASE

In **Model-Based Systems Engineering (MBSE)**, engineers use models to support requirements, design and verification throughout a system’s lifecycle. MBASE applies that approach to agentic systems. A versioned model makes agent responsibilities, tool access and human decisions visible before implementation. Teams can review those decisions together, verify an implementation against the model and change execution tools where the model leaves the choice open. [INCOSE’s MBSE overview](https://www.incose.org/group/mbse-initiative/)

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
node staruml-extension/tools/mdj-inspect.js --qualify examples/prompt-inputs/prompt-inputs.mdj
npm --prefix staruml-extension test
node --test tools/implementation-gate.test.js
```

## Alpha status and roadmap

The extension is **0.4.0**. New models declare language version **0.1.0-alpha.2**. The reader also supports historical **0.1.0-alpha** models without an active Prompt input contract. The canonical specification documents have their own revisions. Versioned model handoff and independent qualification are covered by the implementation guides.

The alpha covers modelling, validation, inspection and model-based implementation guidance. Executing agents and automatically generating an implementation are outside its scope. Sequence combined fragments, migration between language versions and automatic detection of conflicting policies remain open. See [known limitations](docs/en/limitations.md) for experimental mappings and validator coverage.

The roadmap prioritises installation and onboarding, feedback from modelling and dogfooding, and stabilisation of validation and model compatibility. The [modelling procedure](sop/knowhere-modelling-workflow.md) and [implementation contract](sop/implementation-contract-v1.md) are available for early adopters.

Build the bilingual documentation as a static site with Node.js 22.23.4 or newer and npm 9.6.5 or newer. From the repository root, run `cd website && npm ci && npm run build`. The output is in `website/dist/`.

## Documentation and feedback

| Resource | Purpose |
| --- | --- |
| [Architecture](docs/en/architecture.md) | How the language, StarUML extension, CLI and handoff fit together |
| [Specifications](specs/00-specification-generale-v0.3.md) and [metamodel](specs/10-metamodele-v0.3.md) | Language definition and modelling rules |
| [User guide](docs/en/getting-started.md), [glossary](docs/en/glossary.md) and [AI User Manual](ai-manual/en/README.md) | Modelling and interpreting a saved project |
| [Implementation procedure](sop/knowhere-implementation-workflow.md) | Preparing and qualifying an implementation against a model |
| [Contributing](CONTRIBUTING.md) | Test changes and report bugs, modelling gaps or documentation issues |

If you try Knowhere, share a modelling scenario, a validator finding or a gap you encountered. For feedback and technical discussions, contact [Pierre-Philippe Barzin on LinkedIn](https://www.linkedin.com/in/pierre-philippe-barzin/).

## About Isomys

**Knowhere — An Isomys Project.** Created by Pierre-Philippe Barzin. Isomys is a technology consulting practice in development, focused on architecture, modelling, audit and implementation for agentic systems. See the [third-party notices](NOTICE.md).
