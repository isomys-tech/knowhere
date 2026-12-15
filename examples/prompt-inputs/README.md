# Prompt input contract

Open [the model](prompt-inputs.mdj) with a version of Knowhere that supports [PR-004](../../specs/30-artifacts/prompt.md). Create a Component Diagram and drag `CodeReview` from the Model Explorer onto it to see the required `taskId` and optional `diff` attributes. `EmptyPrompt` explicitly declares no inputs. `LegacyPrompt` keeps its own ordinary UML attribute without declaring a Knowhere contract.

Run the inspector from the repository root.

```bash
node staruml-extension/tools/mdj-inspect.js --qualify examples/prompt-inputs/prompt-inputs.mdj
```

# Contrat d'entrée d'un Prompt

Ouvrir [le modèle](prompt-inputs.mdj) avec un outillage Knowhere qui prend en charge [PR-004](../../specs/30-artifacts/prompt.md). Créer un diagramme de composants et y glisser `CodeReview` depuis le Model Explorer pour voir l'entrée obligatoire `taskId` et l'entrée facultative `diff`. `EmptyPrompt` déclare explicitement un contrat vide. `LegacyPrompt` conserve un attribut UML ordinaire sans déclarer de contrat Knowhere.
