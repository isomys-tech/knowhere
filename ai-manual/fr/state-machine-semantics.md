# Knowhere — Sémantique des machines à états (manuel utilisateur destiné aux IA)

[English](../en/state-machine-semantics.md) · **Français**

**Périmètre :** comportement à états (State Machines UML), étape comportementale 3. **Autorité :** [`specs/45-mappings-uml/state-machine.md`](../../specs/45-mappings-uml/state-machine.md) (`SM-001` à `SM-004`) et [`trigger.md`](../../specs/45-mappings-uml/trigger.md) (`TR-001`). En cas de conflit, `/specs` fait foi.

Ce chapitre définit la signification. La sérialisation est définie dans [mdj-encoding.md](mdj-encoding.md) §10.

## 1. Constructions

Knowhere n'ajoute aucun stéréotype, aucune propriété et aucune relation (`SM-001`). UML natif porte la signification :

| Construction | Signification |
| --- | --- |
| `StateMachine` | Les états autorisés d'un cycle de vie et les transitions entre eux dans le temps. |
| `Region` | Un ensemble d'états et de transitions. Un état composite possède ses propres régions. |
| `State` | Un état stable du cycle de vie. |
| `FinalState` | Fin du cycle de vie de la région. |
| `Pseudostate` `initial` | Point de départ d'une région. |
| `Pseudostate` `choice` | Branchement selon les gardes des transitions sortantes. |
| `Pseudostate` `junction` | Branchement ou jonction statique de transitions. |
| `Transition` | Passage de la source à la cible. |
| `Transition.triggers` | Les événements qui déclenchent la transition (`TR-001`). |
| `Transition.guard` | La condition qui DOIT être vraie pour que la transition soit franchie. |
| `Transition.effects` | Comportement exécuté lors du franchissement de la transition. |
| Comportements d'état `entry` / `do` / `exit` | Comportement à l'entrée dans l'état, pendant l'état et à la sortie de l'état. |

Règles supplémentaires :
- Une transition sans trigger est une transition de complétion.
- Le `kind` d'une transition (`external`, `internal`, `local`) conserve sa signification UML.
- Les autres pseudo-états (fork, join, history, points d'entrée/de sortie, terminate) et les sous-machines conservent leur signification UML ; Knowhere ne leur ajoute rien.

## 2. Sujet du cycle de vie (`SM-002`)

- Une State Machine possédée par un élément architectural Knowhere décrit le cycle de vie de **cet** élément. C'est le contexte UML d'un comportement.
- Les états et transitions décrivent l'élément existant. Ils NE DOIVENT PAS être traités comme un nouvel élément ni comme une redéfinition de ses propriétés (`MM-005`).
- Posséder une State Machine n'ajoute aucune caractéristique structurelle à l'élément.
- Une State Machine possédée par un Package ne décrit pas le cycle de vie d'un élément architectural. Elle PEUT décrire un autre objet du domaine, identifié uniquement par son nom et sa documentation. Une IA NE DOIT PAS la rattacher à un élément architectural par son nom.

## 3. Déterminisme (`SM-003`)

- Les triggers, gardes et effets DOIVENT être lus à partir des éléments de modèle (événements, champ de garde, comportements d'effet). Ils NE DOIVENT PAS être lus à partir du libellé affiché, du nom de la transition ou de la géométrie du diagramme.
- L'ordre des transitions dans le modèle n'a pas de signification. Plusieurs transitions sortantes d'un choice sont distinguées par leurs gardes.
- Un événement est identifié par son nom. Son genre (`signal`, `call`, `change`, `time`, `anyReceive`) conserve sa signification UML. Un événement d'appel qui référence une opération (par exemple une opération d'un `«Tool»`) désigne cet appel.
- Les comportements d'état et les effets sont des comportements possédés, identifiés par leurs noms. Lorsqu'un tel comportement est une `Activity`, il suit le mapping workflow ([workflow-semantics.md](workflow-semantics.md)).

## 4. Limites

- Une State Machine décrit les états d'un cycle de vie. Elle ne remplace pas un workflow (Activity) ni un scénario d'interaction (Interaction). Les mêmes étapes NE DEVRAIENT PAS être dupliquées entre les vues.
- Une State Machine, une transition, un événement, une garde ou un effet NE DOIT PAS être interprété comme une relation structurelle, et NE DOIT PAS créer, impliquer ou exiger une quelconque dépendance (`SM-004`, `relations` §2.2 et §11).

## 5. Validation

| Règle | Sévérité | Signification |
| --- | --- | --- |
| `SM-V001` | ERROR | Une transition dont la source ou la cible n'est pas résolue est invalide. |
| `SM-V002` | WARNING | Une transition qui a un nom mais aucun trigger, aucune garde et aucun effet ne porte aucune sémantique de déclenchement. |
