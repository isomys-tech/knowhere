# Getting started with Knowhere in StarUML

**English** · [Français](../fr/getting-started.md)

This guide takes you from installation to a saved, validated Knowhere model. It takes about 15 minutes. For the meaning of each element, see [Static modelling](static-modeling.md).

See the [glossary](glossary.md) for the terms and properties used in the interface.

## 1. Install the extension

Use **StarUML 7.x** and a local copy of this repository. Open your user extension directory for your operating system:

| Platform | User extension directory |
| --- | --- |
| Linux | `~/.config/StarUML/extensions/user/` |
| macOS | `~/Library/Application Support/StarUML/extensions/user/` |
| Windows | `%APPDATA%\StarUML\extensions\user\` |

Create the directory if needed. Copy the entire `staruml-extension` folder into it so that `user/staruml-extension/main.js` exists. Install one copy of the extension. Restart StarUML and look for **Tools > Knowhere**.

To confirm the platform path, see [StarUML's extension installation guide](https://docs.staruml.io/v7/user-guide/managing-extensions/).

## 2. Create a diagram

**File > New**, then **Model > Add Diagram > Component Diagram**.

The Component diagram is the main structural view. The Knowhere Toolbox groups appear according to the diagram type:

| Toolbox group | Items | Diagrams |
| --- | --- | --- |
| Knowhere — Elements | Agent, Model, Tool, Memory, Knowledge Base, Data Store, Guardrail, Router, Orchestrator, MCP Server, External System, Prompt, Template | Component, Class |
| Knowhere — Relations | Uses «uses», Requires Tool, Provides Tool, Enforces «enforces» | Component, Class, Deployment |
| Knowhere — Rules | Policy | Component, Class, Deployment, Use Case |
| Knowhere — Deployment | Runtime, Environment | Deployment |
| Knowhere — Actors | Human | Use Case, Component, Class |

## 3. Create elements

Click an item in a Knowhere group (for example **Agent**), then draw a rectangle on the diagram. StarUML creates the right UML element with the Knowhere stereotype. For example, an Agent is shown as `«Agent» Agent1`. You do not need to know which UML metaclass is used.

Rename the element as usual (double-click, or the `name` property).

The first Knowhere element you create also adds the **Knowhere** profile to the project. Leave it there: elements refer to it.

To show an existing element in another diagram, drag it from the **Model Explorer**. Do not create a second element with the same name.

## 4. Edit Knowhere properties

Select one element, then right-click on the diagram and choose **Edit Knowhere Properties...** (also available under **Tools > Knowhere**).

The dialog shows only the properties defined for that element:

- text fields, such as `mission` for an Agent;
- drop-down lists, such as `creativity`;
- check boxes for a Model's `capabilities`.

Mandatory properties are marked `*`. Leave an optional field empty when you do not want to impose anything: empty means "free choice for the implementer".

The same values are stored as StarUML Tags, so the native **Tag Editor** also works.

## 5. Create relations

Pick a tool in **Knowhere — Relations** and drag from the source element to the target element:

| Tool | Drag from → to | Example |
| --- | --- | --- |
| Uses «uses» | consumer → supplier | SupportAgent → ReasoningModel |
| Requires Tool | component → Tool | SupportAgent → CRMLookup |
| Provides Tool | provider → Tool | CRMGateway → CRMLookup |
| Enforces «enforces» | Guardrail → Policy | PIIFilter → NoExternalPII |

## 6. Add a Policy

- **On an element:** select the element (for example SupportAgent), right-click, and choose **Add Knowhere Policy**. The Policy constrains that element.
- **From the Toolbox:** use **Knowhere — Rules > Policy**. The Policy is created in the diagram's package and applies to that package until you set a scope.
- **To change the scope:** select the Policy together with the elements it constrains, then choose **Tools > Knowhere > Set Policy Scope from Selection**.

Write the rule in the Policy `specification` (in **Edit Knowhere Properties...**), using MUST / MUST NOT.

## 7. Validate

**Tools > Knowhere > Validate Knowhere Model** lists the issues of the current model. Click an element name to select it. For example, an Agent without `mission` reports `ERROR AG-V003`.

StarUML's own **Validation Results** panel shows the same rules when you open or save a file, if **Preferences > General > Validation > Validate Model** is enabled.

## 8. Save

The `.mdj` records the Knowhere **language version** of the model: it is stored in the Knowhere profile created with your first element. A model created with an older extension is *unversioned*. Once it conforms, declare its version with **Tools > Knowhere > Declare Language Version...**.

A model created with an older extension may also lack stereotypes added since, for example `«Template»`. They are then missing from StarUML's **stereotype** selector. Run **Tools > Knowhere > Update Knowhere Profile** once:
- it adds the missing stereotypes to the project's profile;
- it never duplicates or changes anything that already exists.

The same update also happens when you create a Knowhere element from the Toolbox.

### Save the file

**File > Save** writes a `.mdj` file. It contains the whole model: elements, Knowhere properties and relations. This is the file an implementation AI reads (see the [AI manual](../../ai-manual/en/README.md)).

## Shortcut: the complete example

**File > New**, then **Tools > Knowhere > Build Acceptance Example** creates the reference architecture used throughout this documentation. Run it **once** per project. A saved copy is in [`examples/acceptance/`](../../examples/acceptance/README.md).

To check what a saved model contains, from the repository root:

```bash
node staruml-extension/tools/mdj-inspect.js examples/acceptance/knowhere-acceptance.mdj
```
