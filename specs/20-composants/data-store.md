# Knowhere — Composant Data Store

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `20-composants/memory` v0.2 ; `20-composants/knowledge-base` v0.2  
**Identifiant du concept :** `data-store`

---

## 1. Définition normative

Un **Data Store** représente une capacité technique de stockage de données utilisée par la solution.

Il décrit un élément de persistance ou de stockage architecturalement significatif.

Exemples :

- base relationnelle ;
- stockage clé-valeur ;
- stockage documentaire ;
- Vector Store ;
- object storage ;
- stockage de fichiers.

---

## 2. Data Store, Memory et Knowledge Base

Les concepts représentent des niveaux différents :

```text
Memory
Knowledge Base
      ↓
rôle architectural de l'information

Data Store
      ↓
mécanisme de stockage
```

Une Memory ou une Knowledge Base peut être réalisée par un Data Store.

Un Data Store peut aussi être utilisé par d'autres composants sans jouer l'un de ces deux rôles.

---

## 3. Mapping UML

Mapping :

```text
UML::Component + «DataStore»
```

Ce mapping représente le stockage comme service ou composant logiciel logique.

Le déploiement physique du stockage peut être représenté séparément par des Nodes ou Runtime si le projet l'exige.

Le `Datastore` d'un Activity Diagram est un élément de vue comportementale et ne remplace pas le concept architectural `DataStore`.

---

## 4. Propriétés

### 4.1 `dataScope`

**Type :** `string`  
**Statut :** obligatoire

Décrit la nature des données stockées.

Exemples :

```text
Historique conversationnel persistant des utilisateurs.
```

```text
Embeddings du corpus documentaire projet.
```

```text
État d'exécution des workflows.
```

La technologie n'est pas nécessairement précisée.

---

## 5. Liberté d'implémentation

Un modèle peut spécifier :

```text
«DataStore»
ConversationStore

dataScope:
Historique conversationnel persistant.
```

sans imposer PostgreSQL, Redis ou un autre produit.

Si une technologie précise est une contrainte du projet, elle peut être exprimée explicitement dans la spécification ou le déploiement.

---

## 6. Validation

### DS-V001 — Métaclasse

`«DataStore»` s'applique à `UML::Component`.

### DS-V002 — Data scope

`dataScope` doit être défini et non vide.

---

## 7. Décisions

### DS-001 — Data Store = UML Component + «DataStore»

**Statut : APPROUVÉ**

### DS-002 — Data Store est distinct de Memory et Knowledge Base

**Statut : APPROUVÉ**

### DS-003 — `dataScope` est obligatoire

**Statut : APPROUVÉ**

---

**Fin du document v0.1**
