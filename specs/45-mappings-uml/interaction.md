# Knowhere — Mapping Interaction (Sequence Diagram)

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `60-relations/relations` v0.1  
**Identifiant sémantique :** `interaction`

---

## 1. Décision de classification

Knowhere **ne définit pas de stéréotype, de propriété ni de relation** pour les interactions dans cette version.

Un scénario d'interaction est représenté directement par les constructions UML natives :

```text
UML::Interaction
UML::Lifeline
UML::Message
```

Ces constructions sont visualisées dans un Sequence Diagram.

UML fournit déjà :

- les participants d'un scénario ;
- les messages échangés ;
- leur ordre ;
- leur nature (synchrone, asynchrone, réponse, création, destruction) ;
- la référence à une opération appelée.

Créer des constructions Knowhere spécifiques dupliquerait inutilement UML.

---

## 2. Propriété de l'interaction

Une interaction Knowhere DOIT être possédée par une `UML::Collaboration`.

Les propriétés de rôle (`UML::Property`) représentées par les Lifelines DOIVENT appartenir à cette Collaboration.

Elles NE DOIVENT PAS devenir des propriétés structurelles d'un élément architectural Knowhere.

Justification :

- un attribut d'un élément architectural est une propriété structurelle de cet élément au sens UML ;
- dessiner un scénario ne doit pas modifier la structure de l'architecture (`relations` §2.2) ;
- il a été vérifié expérimentalement qu'un outil de modélisation peut placer automatiquement les rôles dans l'élément qui possède l'interaction.

Ce choix porte sur la sémantique du modèle et non sur la procédure d'un outil particulier.

---

## 3. Participants

Une `Lifeline` représente un rôle joué dans le scénario.

Le rôle DEVRAIT être typé par un élément du modèle existant, par exemple un `Agent`, un `Model`, un `Tool`, un `Human`, un `ExternalSystem`, un `Guardrail` ou un `Orchestrator`.

Sémantique :

> une occurrence de l'élément qui type le rôle participe au scénario.

L'identité architecturale du participant est celle de l'élément qui type le rôle.

La Lifeline NE DOIT PAS redéfinir les propriétés de cet élément (`MM-005`).

Une Lifeline dont le rôle n'est pas typé représente un participant sans identité architecturale Knowhere.

---

## 4. Messages

Un `UML::Message` exprime un échange entre deux participants au cours du scénario.

L'ordre des messages est l'ordre défini par l'interaction.

Il ne dépend pas de la position graphique.

La nature du message utilise le `messageSort` UML :

| `messageSort` | Signification |
| --- | --- |
| `synchCall` | appel synchrone (valeur par défaut) |
| `asynchCall` | appel asynchrone |
| `asynchSignal` | envoi d'un signal asynchrone |
| `reply` | réponse à un appel |
| `createMessage` | création d'un participant |
| `deleteMessage` | destruction d'un participant |

Lorsque le message référence une opération (`signature`), cette opération identifie l'échange.

Sinon, le nom du message décrit l'échange.

---

## 5. Invocation d'un Tool, d'un Model ou d'un autre élément

Aucune sémantique Knowhere spécifique n'est ajoutée.

Un message adressé à un participant typé par un `«Tool»` exprime l'invocation de cette capacité.

Lorsque la `signature` du message est une opération de ce Tool, elle désigne l'opération du contrat invoquée (`TO-003`).

Si le participant est typé par le `«Tool»` plutôt que par l'élément qui le fournit, le fournisseur reste libre pour l'implémentation (`TO-004`, `MM-014`).

Un message adressé à un participant typé par un `«Model»`, un `«Human»` ou tout autre élément suit la même règle générale.

---

## 6. Interaction et structure

Un message NE DOIT PAS être interprété comme une relation structurelle.

Il NE DOIT PAS créer, impliquer ou exiger automatiquement une dépendance structurelle (`relations` §2.2 et §11 ; `relation-matrix` §4).

Un scénario peut montrer un échange qui n'existe pas comme dépendance structurelle stable.

---

## 7. Portée de cette version

Cette version couvre les **scénarios linéaires** : une suite ordonnée de messages entre participants.

Les fragments combinés (`alt`, `opt`, `loop`, `par`, etc.) ne sont **pas** couverts.

Raison : l'appartenance d'un message à un opérande de fragment n'est pas récupérable de manière déterministe à partir du modèle observé dans l'outil de modélisation actuel.

Un modèle PEUT contenir des fragments combinés, mais leur sémantique n'est pas définie par Knowhere dans cette version.

---

## 8. Validation

### IN-V001 — Propriété de l'interaction

Une Interaction directement possédée par un élément architectural Knowhere est une **erreur**.

### IN-V002 — Rôles

Le rôle représenté par une Lifeline DOIT appartenir à la Collaboration qui possède l'interaction.

Un rôle possédé par un élément architectural Knowhere est une **erreur**.

### IN-V003 — Participant typé

Une Lifeline sans rôle, ou dont le rôle n'est pas typé, produit un **avertissement**.

---

## 9. Décisions

### IN-001 — Les interactions utilisent UML Interaction, Lifeline et Message

Aucun stéréotype, aucune propriété et aucune relation Knowhere ne sont ajoutés.

**Statut : APPROUVÉ** (décision des Gardiens D-SEQ-1, 2026-10-08)

### IN-002 — Une interaction est possédée par une Collaboration

Les rôles des Lifelines appartiennent à cette Collaboration et NE DOIVENT PAS devenir des propriétés structurelles d'un élément architectural Knowhere.

**Statut : APPROUVÉ** (décision des Gardiens D-SEQ-1, 2026-10-08)

### IN-003 — Une interaction directement possédée par un élément Knowhere est une erreur de validation

**Statut : APPROUVÉ** (décision des Gardiens D-SEQ-1, 2026-10-08)

### IN-004 — Une Lifeline sans type exploitable est un avertissement

**Statut : APPROUVÉ** (décision des Gardiens D-SEQ-1, 2026-10-08)

### IN-005 — Seuls les scénarios linéaires sont couverts

Les fragments combinés sont reportés.

**Statut : APPROUVÉ** (décision des Gardiens D-SEQ-1, 2026-10-08)

---

**Fin du document v0.1**
