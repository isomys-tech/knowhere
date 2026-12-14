# Knowhere — Interaction semantics (AI User Manual)

**English** · [Français](../fr/interaction-semantics.md)

**Scope:** interaction scenarios (UML Sequence Diagrams), behavioural stage 1 (alpha). **Authority:** [`specs/45-mappings-uml/interaction.md`](../../specs/45-mappings-uml/interaction.md) (decisions `IN-001` to `IN-005`, Guardian decision D-SEQ-1). On any conflict, `/specs` wins.

This chapter defines meaning. Serialization is defined in [mdj-encoding.md](mdj-encoding.md) §8.

## 1. Constructs

Knowhere adds no stereotype, property or relation for interactions (`IN-001`). The native UML constructs carry the meaning:

| Construct | Meaning |
| --- | --- |
| `UML::Interaction` | One scenario: an ordered exchange of messages between participants during an execution. |
| `UML::Lifeline` | A participant role in that scenario. |
| Role (`UML::Property`) represented by a Lifeline | Typed by an existing model element. An occurrence of that element plays the role. |
| `UML::Message` | One exchange from a sender participant to a receiver participant. |

## 2. Rules

- An Interaction MUST be owned through a `UML::Collaboration` (`IN-002`).
- Lifeline roles MUST belong to that Collaboration. They MUST NOT be structural properties of a Knowhere architectural element (`IN-002`).
- An Interaction owned directly by a Knowhere element is invalid (`IN-003`). When it happens anyway, the role attributes found on that element are a modelling error to report. They MUST NOT be read as an intended structural part of the element.
- A participant's architectural identity is the element that types its role. The Lifeline MUST NOT be treated as a new element, and it does not redefine the element's properties (`MM-005`).
- A Lifeline whose role is untyped is a participant without Knowhere identity. It SHOULD be reported (`IN-004`), and it MUST NOT be matched to an element by name.
- Message order is the order of the Interaction's messages. It MUST NOT be derived from diagram geometry.
- The kind of a message is its UML `messageSort`:
  - `synchCall` (the default when absent): synchronous call;
  - `asynchCall`: asynchronous call;
  - `asynchSignal`: asynchronous signal;
  - `reply`: answer;
  - `createMessage`: creation of the receiver;
  - `deleteMessage`: destruction of the receiver.
- When a message has a `signature`, the referenced operation identifies the exchange; otherwise the message name describes it.

## 3. Invoking Tools, Models and other elements

- A message to a participant typed by a `«Tool»` means that the sender invokes that capability. A signature that is an operation of the Tool designates the invoked contract operation (`TO-003`).
- If the participant is typed by the `«Tool»` and not by a provider (for example an `«MCPServer»`), the provider remains an implementation choice (`TO-004`, `MM-014`). If it is typed by the provider, that provider is part of the scenario.
- Messages to participants typed by `«Model»`, `«Human»`, `«ExternalSystem»`, `«Guardrail»`, `«Orchestrator»` or any other element follow the same general rule. No additional Knowhere meaning applies.

## 4. Interactions and structure

- A message MUST NOT be interpreted as a structural relation. It MUST NOT create, imply or require `«uses»`, a Required Tool, a Provided Tool or any other dependency (`relations` §2.2 and §11, `relation-matrix` §4).
- A scenario MAY show an exchange that has no structural counterpart. This is legitimate and MUST NOT be reported as an inconsistency.
- Static constraints and Policies keep applying to the elements that take part in a scenario.

## 5. Not covered

- Combined fragments (`alt`, `opt`, `loop`, `par`, …) are out of scope (`IN-005`). Message membership in an operand is not recoverable from the model. If a model contains combined fragments, an AI MUST NOT infer conditional, optional, repeated or parallel semantics from them, and SHOULD report that they were ignored.
- Workflows, state machines and deployment are specified in their own chapters: [workflow-semantics.md](workflow-semantics.md), [state-machine-semantics.md](state-machine-semantics.md), [deployment-semantics.md](deployment-semantics.md).
