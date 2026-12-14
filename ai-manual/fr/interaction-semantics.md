# Knowhere — Sémantique des interactions (manuel utilisateur destiné aux IA)

[English](../en/interaction-semantics.md) · **Français**

**Périmètre :** scénarios d'interaction (Sequence Diagrams UML), étape comportementale 1 (alpha). **Autorité :** [`specs/45-mappings-uml/interaction.md`](../../specs/45-mappings-uml/interaction.md) (décisions `IN-001` à `IN-005`, décision des Gardiens D-SEQ-1). En cas de conflit, `/specs` fait foi.

Ce chapitre définit la signification. La sérialisation est définie dans [mdj-encoding.md](mdj-encoding.md) §8.

## 1. Constructions

Knowhere n'ajoute aucun stéréotype, aucune propriété et aucune relation pour les interactions (`IN-001`). Les constructions UML natives portent la signification :

| Construction | Signification |
| --- | --- |
| `UML::Interaction` | Un scénario : un échange ordonné de messages entre participants au cours d'une exécution. |
| `UML::Lifeline` | Un rôle de participant dans ce scénario. |
| Rôle (`UML::Property`) représenté par une Lifeline | Typé par un élément existant du modèle. Une occurrence de cet élément joue le rôle. |
| `UML::Message` | Un échange d'un participant émetteur vers un participant récepteur. |

## 2. Règles

- Une Interaction DOIT être possédée au travers d'une `UML::Collaboration` (`IN-002`).
- Les rôles des Lifelines DOIVENT appartenir à cette Collaboration. Ils NE DOIVENT PAS être des propriétés structurelles d'un élément architectural Knowhere (`IN-002`).
- Une Interaction directement possédée par un élément Knowhere est invalide (`IN-003`). Lorsque cela se produit malgré tout, les attributs de rôle trouvés sur cet élément sont une erreur de modélisation à signaler. Ils NE DOIVENT PAS être lus comme une partie structurelle voulue de l'élément.
- L'identité architecturale d'un participant est l'élément qui type son rôle. La Lifeline NE DOIT PAS être traitée comme un nouvel élément, et elle ne redéfinit pas les propriétés de l'élément (`MM-005`).
- Une Lifeline dont le rôle n'est pas typé est un participant sans identité Knowhere. Elle DEVRAIT être signalée (`IN-004`), et elle NE DOIT PAS être associée à un élément par son nom.
- L'ordre des messages est l'ordre des messages de l'Interaction. Il NE DOIT PAS être déduit de la géométrie du diagramme.
- La nature d'un message est son `messageSort` UML :
  - `synchCall` (valeur par défaut en cas d'absence) : appel synchrone ;
  - `asynchCall` : appel asynchrone ;
  - `asynchSignal` : signal asynchrone ;
  - `reply` : réponse ;
  - `createMessage` : création du récepteur ;
  - `deleteMessage` : destruction du récepteur.
- Lorsqu'un message possède une `signature`, l'opération référencée identifie l'échange ; sinon, le nom du message le décrit.

## 3. Invocation de Tools, de Models et d'autres éléments

- Un message adressé à un participant typé par un `«Tool»` signifie que l'émetteur invoque cette capacité. Une signature qui est une opération du Tool désigne l'opération du contrat invoquée (`TO-003`).
- Si le participant est typé par le `«Tool»` et non par un fournisseur (par exemple un `«MCPServer»`), le fournisseur reste un choix d'implémentation (`TO-004`, `MM-014`). S'il est typé par le fournisseur, ce fournisseur fait partie du scénario.
- Les messages adressés à des participants typés par `«Model»`, `«Human»`, `«ExternalSystem»`, `«Guardrail»`, `«Orchestrator»` ou tout autre élément suivent la même règle générale. Aucune signification Knowhere supplémentaire ne s'applique.

## 4. Interactions et structure

- Un message NE DOIT PAS être interprété comme une relation structurelle. Il NE DOIT PAS créer, impliquer ou exiger `«uses»`, un Required Tool, un Provided Tool ou toute autre dépendance (`relations` §2.2 et §11, `relation-matrix` §4).
- Un scénario PEUT montrer un échange qui n'a pas de contrepartie structurelle. Cela est légitime et NE DOIT PAS être signalé comme une incohérence.
- Les contraintes et Policies statiques continuent de s'appliquer aux éléments qui prennent part à un scénario.

## 5. Non couvert

- Les fragments combinés (`alt`, `opt`, `loop`, `par`, …) sont hors périmètre (`IN-005`). L'appartenance d'un message à un opérande n'est pas récupérable à partir du modèle. Si un modèle contient des fragments combinés, une IA NE DOIT PAS en déduire une sémantique conditionnelle, optionnelle, répétée ou parallèle, et DEVRAIT signaler qu'ils ont été ignorés.
- Les workflows, les machines à états et le déploiement sont spécifiés dans leurs propres chapitres : [workflow-semantics.md](workflow-semantics.md), [state-machine-semantics.md](state-machine-semantics.md), [deployment-semantics.md](deployment-semantics.md).
