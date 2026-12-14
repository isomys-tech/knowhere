# Modéliser les cycles de vie (diagrammes d'états)

[English](../en/state-machines.md) · **Français**

Une State Machine décrit les **états** dans lesquels un élément peut se trouver, et les **transitions** entre eux au fil du temps. Knowhere utilise pour cela de l'UML simple, sans stéréotype Knowhere. Les règles se trouvent dans [`specs/45-mappings-uml/state-machine.md`](../../specs/45-mappings-uml/state-machine.md).

Utilisez le bon diagramme pour la bonne question :
- une State Machine montre les états d'un cycle de vie ;
- un [workflow](workflows.md) montre comment les étapes s'enchaînent ;
- une [interaction](interactions.md) montre un scénario de messages échangés.

## Construire un cycle de vie

1. **Sélectionnez l'élément dont vous décrivez le cycle de vie** dans le Model Explorer (par exemple `«Agent» SupportAgent`), puis **Model > Add Diagram > Statechart Diagram**. La State Machine est placée sous cet élément, ce qui signifie « ceci est le cycle de vie de SupportAgent ». Elle n'ajoute rien à la structure de l'élément.
   - Pour décrire les états de quelque chose qui n'est pas un élément architectural (par exemple une demande client), créez plutôt le diagramme sur un **package**.
2. Placez les états avec la Toolbox :
   - **Initial** ;
   - **State** (un par état du cycle de vie) ;
   - **Final State** ;
   - **Choice**, pour brancher selon des conditions.

   Un état peut contenir des sous-états (état composite).
3. Dessinez les **Transitions**. Dans le champ QuickEdit qui s'ouvre, tapez `trigger [guard] / effect`, par exemple :
   - `requestReceived`
   - `[needsHumanApproval]`
   - `fatalError / logError`

   StarUML stocke chaque partie comme un élément du modèle : un événement, une garde et un comportement d'effet. Une transition sans déclencheur se déclenche lorsque l'état source se termine.
4. **Comportement entry / do / exit d'un état :** sélectionnez l'état, puis **Model > Add > Entry Activity** (ou Do / Exit Activity), et nommez-le (par exemple `loadContext`).

Exemple : [`examples/state-machines/support-agent-lifecycle.mdj`](../../examples/state-machines/README.md) :

```text
Initial → Idle
Idle —requestReceived→ Processing          (entry / loadContext)
Processing —analysisDone→ (choice)
   [needsHumanApproval] → WaitingForApproval
   [readyToAnswer]      → Responding
WaitingForApproval —approved→ Responding
WaitingForApproval —rejected / logError→ Rejected
Responding —completed→ Idle
Processing —fatalError / logError→ Failed → Final
```

## Ce que cela signifie

- Une State Machine placée sous un élément est le cycle de vie de cet élément. Les états appartiennent à ce même élément, pas à une copie de celui-ci.
- Les déclencheurs, gardes et effets ne comptent que lorsqu'ils sont saisis comme ci-dessus. Taper du texte dans le **nom** de la transition ne porte aucune signification, et le validateur émet un avertissement.
- Un déclencheur peut désigner un appel à une opération, par exemple une opération d'un Tool (définissez la `targetOperation` de l'événement).
- Une transition ou un effet n'est **pas** une relation structurelle. « Processing appelle CRMLookup » ne crée ni `«uses»` ni Required Tool.

## Ce que vérifie le validateur

| Règle | Sévérité | Quand |
| --- | --- | --- |
| SM-V001 | Erreur | Une transition a un état source ou cible manquant. |
| SM-V002 | Avertissement | Une transition a un nom mais aucun déclencheur, garde ni effet. |

## Pas encore couvert

- Fork / join, historique, points d'entrée / de sortie, terminate et sous-machines conservent leur signification UML simple. Knowhere n'y ajoute encore rien.
- Lier le comportement d'un état à un workflow existant défini ailleurs.
