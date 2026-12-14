# Modéliser les interactions (diagrammes de séquence)

[English](../en/interactions.md) · **Français**

Un diagramme de séquence (Sequence Diagram) montre un **scénario** : qui parle à qui, dans quel ordre, au cours d'une exécution. Knowhere utilise pour cela de l'UML simple. Il n'y a aucun stéréotype, aucune propriété ni aucune relation Knowhere à apprendre. Les règles se trouvent dans [`specs/45-mappings-uml/interaction.md`](../../specs/45-mappings-uml/interaction.md).

Les interactions décrivent du comportement. Elles ne modifient jamais l'architecture statique décrite dans [Modélisation statique](static-modeling.md).

## Construire un scénario

1. **Créez le diagramme de séquence depuis le Package qui le contient**, et non depuis un élément architectural. Dans StarUML, sélectionnez le package dans le Model Explorer (par exemple `KnowhereAcceptance`), puis utilisez **Model > Add Diagram > Sequence Diagram**. StarUML place le scénario dans une Collaboration UML, qui est le propriétaire requis.
2. **Ajoutez les participants en faisant glisser des éléments existants depuis le Model Explorer** sur le diagramme : Customer, SupportAgent, CRMLookup, ReasoningModel… Chaque Lifeline fait alors référence à l'élément existant. Ne créez pas de Lifelines depuis la Toolbox en tapant leur nom à la main : cela donne des participants sans identité architecturale, et le validateur émet un avertissement.
3. **Dessinez les messages** de haut en bas avec l'outil **Message**. L'ordre dans le diagramme est l'ordre du scénario, et StarUML le stocke dans le modèle.
4. Optionnellement :
   - **Pour appeler une opération d'un Tool :** ajoutez d'abord l'opération au Tool (sélectionnez le Tool, puis **Model > Add > Operation**), puis choisissez-la dans la propriété `signature` du message.
   - **Pour définir le type de message :** utilisez `messageSort` (`synchCall` par défaut ; également `asynchCall`, `asynchSignal`, `reply`, `createMessage`, `deleteMessage`).

Exemple, avec l'architecture d'acceptation (enregistré dans [`examples/interactions/support-scenario.mdj`](../../examples/interactions/support-scenario.mdj)) :

| # | De → Vers | Message | Type |
| --- | --- | --- | --- |
| 1 | Customer → SupportAgent | `askQuestion` | appel synchrone |
| 2 | SupportAgent → CRMLookup | `getCustomer` (opération du `«Tool»`) | appel synchrone |
| 3 | SupportAgent → ReasoningModel | `reason` | appel synchrone |
| 4 | SupportAgent → Customer | `answer` | réponse |

## Ce que signifie un scénario

- Un participant est une occurrence de l'élément auquel il fait référence. « CRMLookup » dans le scénario *est* le `«Tool»` CRMLookup de l'architecture.
- Un message vers un participant `«Tool»` est une invocation de cette capacité. Si le participant est le Tool plutôt que son fournisseur (par exemple un MCP Server), le fournisseur reste libre pour l'implémenteur.
- Un message n'est **pas** une relation structurelle. « SupportAgent appelle ReasoningModel » dans un scénario ne crée, n'exige ni ne remplace `SupportAgent «uses» ReasoningModel`. Dessinez la relation structurelle dans la vue statique lorsqu'il s'agit d'une dépendance stable.

## Ce que vérifie le validateur

| Règle | Sévérité | Quand |
| --- | --- | --- |
| IN-V001 | Erreur | L'Interaction est possédée directement par un élément architectural (par exemple un diagramme de séquence créé sous SupportAgent). StarUML ajouterait alors les rôles des Lifelines comme attributs de cet élément, ce qui modifie l'architecture. |
| IN-V002 | Erreur | Un rôle de Lifeline appartient à un élément architectural au lieu de la Collaboration. |
| IN-V003 | Avertissement | Une Lifeline n'a pas de rôle typé (participant sans identité). |

Pour corriger IN-V001 ou IN-V002, recréez le scénario depuis le package et supprimez de l'élément les attributs parasites (comme `Role1`).

## Pas encore couvert

- Les **fragments combinés** (`alt`, `opt`, `loop`, `par`). StarUML n'enregistre pas dans le modèle quels messages appartiennent à quel fragment ; Knowhere ne peut donc pas encore leur donner une signification fiable. Gardez des scénarios linéaires.
- Pour le déploiement, voir [Modéliser le déploiement](deployment.md). Pour les workflows et les cycles de vie, voir [Modéliser les workflows](workflows.md) et [Modéliser les cycles de vie](state-machines.md).
