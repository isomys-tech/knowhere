# Knowhere — Composant Orchestrator

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `20-composants/agent` v0.2 ; `45-mappings-uml/workflow` v0.6  
**Identifiant du concept :** `orchestrator`

---

## 1. Définition normative

Un **Orchestrator** est un composant architectural chargé de coordonner l'exécution de plusieurs composants, étapes ou workflows.

Il peut notamment :

- démarrer une séquence ;
- coordonner plusieurs Agents ;
- gérer l'ordre des opérations ;
- attendre des résultats ;
- appliquer des règles de reprise ou d'échec ;
- déclencher des workflows.

---

## 2. KISS — Orchestrator ou Activity ?

Un workflow n'a pas besoin d'un Orchestrator.

Si le besoin consiste uniquement à décrire :

```text
A → B → C
```

un `Activity Diagram` UML suffit.

Un Orchestrator doit être représenté uniquement lorsqu'un composant runtime identifiable est réellement responsable de l'exécution ou de la coordination.

---

## 3. Mapping UML

Mapping :

```text
UML::Component + «Orchestrator»
```

**Décision approuvée (`OR-001`) : `Orchestrator` étend `UML::Component`.**

---

## 4. Propriétés

### 4.1 `mission`

**Type :** `string`  
**Statut :** obligatoire

Décrit ce que l'Orchestrator coordonne et dans quel but.

Exemple :

```text
Coordonner le traitement d'une demande entre les Agents de recherche, rédaction et validation.
```

---

## 5. Orchestrator et Agent

Un Orchestrator peut être totalement déterministe.

S'il utilise une capacité d'IA et possède une latitude décisionnelle suffisante pour répondre à la définition d'un Agent, Knowhere recommande de le modéliser comme :

```text
«Agent»
OrchestrationAgent
```

dont la `mission` est l'orchestration.

Cette règle évite de créer une taxonomie parallèle de composants agentiques.

---

## 6. Relations

Un Orchestrator peut coordonner :

- Agents ;
- Tools ;
- workflows ;
- Human Actors ;
- External Systems.

Les workflows eux-mêmes restent représentés par des `UML::Activity`.

---

## 7. Validation

### OR-V001 — Métaclasse

`«Orchestrator»` s'applique à `UML::Component`.

### OR-V002 — Mission

`mission` doit être défini et non vide.

---

## 8. Décisions

### OR-001 — Orchestrator = UML Component + «Orchestrator»

**Statut : APPROUVÉ**

### OR-002 — Activity reste la représentation d'un workflow

**Statut : APPROUVÉ**

### OR-003 — Un orchestrateur agentique doit préférentiellement être modélisé comme Agent

**Statut : APPROUVÉ**

---

**Fin du document v0.1**
