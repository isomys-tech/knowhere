# Knowhere — Composant Router

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `20-composants/agent` v0.2  
**Identifiant du concept :** `router`

---

## 1. Définition normative

Un **Router** est un composant architectural dont la responsabilité principale est de sélectionner une destination, un traitement ou un chemin d'exécution parmi plusieurs possibilités.

Exemples :

- choisir l'Agent spécialisé qui doit traiter une demande ;
- sélectionner un Tool ;
- sélectionner un Model ;
- diriger une requête vers un système ou workflow.

---

## 2. KISS — Router ou Decision Node ?

Un Router ne doit pas être créé lorsqu'une simple décision locale dans un workflow suffit.

Si la logique est :

```text
[cas A] → Action A
[cas B] → Action B
```

un `Decision Node` UML dans un Activity Diagram est préférable.

Un `Router` devient pertinent lorsque la fonction de routage est :

- réutilisable ;
- partagée ;
- architecturalement identifiable ;
- suffisamment importante pour être représentée comme un composant.

---

## 3. Mapping UML

Mapping :

```text
UML::Component + «Router»
```

**Décision approuvée (`RO-001`) : `Router` étend `UML::Component`.**

---

## 4. Propriétés

### 4.1 `mission`

**Type :** `string`  
**Statut :** obligatoire

Décrit le rôle de routage attendu.

Exemple :

```text
Diriger chaque demande vers l'Agent spécialisé correspondant au domaine identifié.
```

La stratégie technique de routage n'est pas imposée.

---

## 5. Router et Agent

Un Router peut être déterministe ou utiliser une capacité d'IA.

Si son comportement répond pleinement à la définition d'un Agent — mission, capacité d'IA, latitude décisionnelle — l'architecte devrait préférer :

```text
«Agent»
RoutingAgent
```

plutôt que créer une double sémantique inutile.

Le stéréotype `Router` vise principalement un composant de routage identifiable dont le rôle architectural est plus important que son éventuelle intelligence interne.

---

## 6. Validation

### RO-V001 — Métaclasse

`«Router»` s'applique à `UML::Component`.

### RO-V002 — Mission

`mission` doit être défini et non vide.

---

## 7. Décisions

### RO-001 — Router = UML Component + «Router»

**Statut : APPROUVÉ**

### RO-002 — Un Decision Node UML est préféré pour une décision locale

**Statut : APPROUVÉ**

### RO-003 — Un Router agentique peut être modélisé comme Agent

**Statut : APPROUVÉ**

---

**Fin du document v0.1**
