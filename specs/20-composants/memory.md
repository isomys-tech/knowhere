# Knowhere — Composant Memory

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.2  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `20-composants/agent` v0.2  
**Identifiant du concept :** `memory`

---

## 1. Définition normative

Une **Memory** représente une capacité de conservation et de restitution d'informations issues de l'exécution ou des interactions du système afin d'influencer des comportements futurs.

La Memory est donc principalement **dynamique**.

Elle se distingue d'une Knowledge Base, qui représente principalement une source de connaissance de référence.

Exemples de contenu de Memory :

- historique conversationnel pertinent ;
- préférences apprises ;
- état d'une tâche ;
- faits découverts pendant l'exécution ;
- résultats antérieurs ;
- expérience accumulée.

---

## 2. Mapping UML

Mapping :

```text
UML::Component + «Memory»
```

Justification :

- Memory est une capacité logique utilisée par un ou plusieurs Agents ;
- son stockage physique peut varier ;
- plusieurs implémentations techniques peuvent satisfaire la même intention ;
- sa représentation comme Component évite de confondre le besoin de mémoire avec une technologie de stockage.

**Décision approuvée (`ME-001`) : `Memory` étend `UML::Component`.**

---

## 3. Propriétés

### 3.1 `scope`

**Type :** `enum`  
**Statut :** optionnel  
**Valeur par défaut :** aucune

Valeurs :

```text
session
agent
shared
```

#### `session`

La mémoire est limitée à une session, conversation ou exécution.

#### `agent`

La mémoire persiste au-delà d'une session mais appartient fonctionnellement à un Agent.

#### `shared`

La mémoire peut être partagée par plusieurs composants ou Agents.

L'absence de `scope` laisse ce choix à l'IA d'implémentation.

### 3.2 `persistence`

**Type :** `enum`  
**Statut :** optionnel  
**Valeur par défaut :** aucune

Valeurs :

```text
transient
persistent
```

`transient` indique que la mémoire n'a pas vocation à survivre au contexte d'exécution pertinent.

`persistent` indique que la mémoire doit survivre au-delà de ce contexte.

Aucune technologie de stockage n'est imposée.

---

## 4. Memory n'est pas une technologie de stockage

Les éléments suivants ne sont pas des synonymes de Memory :

- PostgreSQL ;
- Redis ;
- fichier JSON ;
- Vector Store ;
- base de données documentaire.

Ce sont des mécanismes d'implémentation possibles.

Une Memory peut être réalisée avec l'une ou plusieurs de ces technologies.

Knowhere spécifie d'abord le besoin de mémoire et ses propriétés architecturales.

---

## 5. Memory et Knowledge Base

Distinction (`ME-005`) :

```text
Memory
→ information principalement acquise ou modifiée pendant le fonctionnement du système

Knowledge Base
→ information de référence principalement fournie au système
```

La frontière n'est pas basée uniquement sur la technologie.

Une même base de données physique pourrait techniquement supporter les deux rôles.

Knowhere distingue les rôles architecturaux.

---

## 6. Relations

Une Memory peut notamment être :

- utilisée par un Agent ;
- partagée par plusieurs Agents ;
- associée à un stockage ou un composant de persistance ;
- alimentée ou consultée dans un workflow.

Les relations UML existantes doivent être privilégiées.

---

## 7. Validation

### ME-V001 — Métaclasse

`«Memory»` s'applique à `UML::Component`.

### ME-V002 — Nom

Le Component doit avoir un nom non vide.

### ME-V003 — Scope

Si `scope` est défini :

```text
session
agent
shared
```

sont les seules valeurs autorisées.

### ME-V004 — Persistence

Si `persistence` est défini :

```text
transient
persistent
```

sont les seules valeurs autorisées.

---

## 8. Décisions

### ME-001 — Memory = UML Component + «Memory»

**Statut : APPROUVÉ**

### ME-002 — Memory décrit un rôle logique, pas une technologie

**Statut : APPROUVÉ**

### ME-003 — `scope` est optionnel et structuré

**Statut : APPROUVÉ**

### ME-004 — `persistence` est optionnel et structuré

**Statut : APPROUVÉ**

### ME-005 — Memory et Knowledge Base sont deux rôles distincts

**Statut : APPROUVÉ**

---

## 9. Question résolue

### Q-ME-001 — `agent` est-il un bon niveau de scope ?

Le terme signifie ici :

> mémoire persistante propre à un Agent logique.

Si l'expérience montre qu'il faut distinguer utilisateur, tenant, projet ou organisation, ces scopes pourront être ajoutés ultérieurement.

Décision :

**Ne pas les ajouter maintenant.**

Le vocabulaire reste limité à `session`, `agent` et `shared` jusqu'à ce qu'un besoin réel justifie un autre niveau de scope.

**Statut : RÉSOLU.**


---

**Fin du document v0.2**
