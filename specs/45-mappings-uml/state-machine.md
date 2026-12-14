# Knowhere — Mapping State Machine

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `45-mappings-uml/trigger` v0.1 ; `60-relations/relations` v0.1  
**Identifiant sémantique :** `state-machine`

---

## 1. Décision de classification

Knowhere **ne définit pas de stéréotype, de propriété ni de relation** pour les machines à états dans cette version.

Un comportement à états est représenté directement par les constructions UML natives :

```text
UML::StateMachine
UML::Region
UML::State / UML::FinalState
UML::Pseudostate
UML::Transition
UML::Event (triggers)
```

---

## 2. Élément dont la machine décrit le cycle de vie

Une State Machine possédée par un élément architectural Knowhere décrit le cycle de vie de cet élément.

Il s'agit de la sémantique UML du contexte d'un comportement : le classifier qui possède le comportement.

L'identité de l'élément décrit est celle de l'élément propriétaire.

La State Machine NE DOIT PAS redéfinir les propriétés de cet élément (`MM-005`).

Posséder une State Machine n'ajoute aucune propriété structurelle à l'élément.

Une State Machine possédée par un Package ne décrit pas le cycle de vie d'un élément architectural.

Elle PEUT décrire les états d'un autre objet du domaine, par exemple l'exécution d'une demande, désigné par son nom et sa documentation.

---

## 3. États et pseudo-états

Le cœur couvert par cette version est :

| Construction | Signification |
| --- | --- |
| `State` | état stable du cycle de vie |
| `State` contenant des régions | état composite ; ses sous-états appartiennent à ses régions |
| `Pseudostate` `initial` | état de départ d'une région |
| `FinalState` | fin du cycle de vie de la région |
| `Pseudostate` `choice` | branchement évalué selon les gardes des transitions sortantes |
| `Pseudostate` `junction` | branchement ou jonction statique de transitions |

Les autres pseudo-états (`fork`, `join`, `shallowHistory`, `deepHistory`, `entryPoint`, `exitPoint`, `terminate`) et les sous-machines conservent leur sémantique UML.

Knowhere ne leur ajoute rien dans cette version.

---

## 4. Transitions

Une `Transition` relie un état ou pseudo-état source à un état ou pseudo-état cible.

Elle peut porter :

- des **triggers** : les événements qui la déclenchent ;
- une **garde** : la condition qui doit être vraie pour la franchir ;
- des **effets** : les comportements exécutés lors du franchissement.

Le `kind` UML (`external`, `internal`, `local`) conserve sa sémantique UML.

Une transition sans trigger est une transition de complétion au sens UML.

L'ordre des transitions dans le modèle n'a pas de signification.

La position graphique et le libellé affiché ne portent aucune sémantique. Seuls les triggers, la garde et les effets du modèle en portent.

---

## 5. Événements

Les triggers réutilisent le mécanisme UML d'événement (`TR-001`).

Un événement est identifié par son nom.

Son genre UML (`signal`, `call`, `change`, `time`, `anyReceive`) conserve sa sémantique UML.

Lorsqu'un événement d'appel référence une opération, par exemple une opération d'un `«Tool»`, cette opération identifie l'appel attendu.

---

## 6. Comportements d'état et effets

Les comportements `entry`, `do`, `exit` d'un état et les effets d'une transition sont des comportements UML possédés.

Leur nom décrit le comportement.

Lorsqu'un tel comportement est une `Activity`, celle-ci suit le mapping `workflow`.

Le rattachement d'un comportement d'état à une Activity existante définie ailleurs n'est pas couvert dans cette version.

---

## 7. Relation avec les autres vues comportementales

Une State Machine décrit les **états autorisés d'un cycle de vie et leurs transitions dans le temps**.

Elle ne remplace pas :

- une `Activity` pour décrire un workflow (`workflow`) ;
- une `Interaction` pour décrire un scénario d'échanges (`interaction`).

---

## 8. Comportement et structure

Une State Machine, une transition, un trigger, une garde ou un effet NE DOIT PAS être interprété comme une relation structurelle.

Il NE DOIT PAS créer, impliquer ou exiger automatiquement une dépendance structurelle (`relations` §2.2 et §11).

---

## 9. Validation

### SM-V001 — Transition résolue

Une `Transition` dont la source ou la cible n'est pas un état ou pseudo-état du modèle est une **erreur**.

### SM-V002 — Libellé sans sémantique

Une `Transition` qui porte un nom mais aucun trigger, aucune garde et aucun effet produit un **avertissement**.

Le nom d'une transition ne porte pas de sémantique de déclenchement.

---

## 10. Décisions

### SM-001 — Les machines à états utilisent les constructions UML natives

Aucun stéréotype, aucune propriété et aucune relation Knowhere ne sont ajoutés.

**Statut : APPROUVÉ** — mapping UML natif sans décision sémantique nouvelle (mandat des Gardiens, étape comportementale 3, 2026-10-08)

### SM-002 — Une State Machine possédée par un élément décrit le cycle de vie de cet élément

Sémantique UML du contexte d'un comportement.

**Statut : APPROUVÉ** — mapping UML natif (mandat des Gardiens, étape comportementale 3, 2026-10-08)

### SM-003 — Triggers, gardes et effets sont lus depuis le modèle, jamais depuis le libellé ou la géométrie

**Statut : APPROUVÉ** — mapping UML natif (mandat des Gardiens, étape comportementale 3, 2026-10-08)

### SM-004 — Le comportement à états ne crée pas de structure

**Statut : APPROUVÉ** — mapping UML natif (mandat des Gardiens, étape comportementale 3, 2026-10-08)

---

**Fin du document v0.1**
