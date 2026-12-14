# Knowhere — Déploiement

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `40-deploiement/runtime` v0.1 ; `40-deploiement/environment` v0.1 ; `60-relations/relations` v0.1  
**Identifiant sémantique :** `deployment`

---

## 1. Objet

Le déploiement répond à la question :

> où un élément architectural s'exécute-t-il ?

Il ne décrit ni ce dont l'élément dépend fonctionnellement, ni comment il est invoqué.

Knowhere ne définit **aucune relation `runsOn`, `deployedOn` ou `contains`** et **aucun stéréotype de déploiement**.

---

## 2. Contexte et environnement d'exécution

Un `«Environment»` (`UML::Package`) est un **contexte de déploiement** (`EN-001`).

Il regroupe son contenu par **appartenance UML** : un `«Runtime»` possédé par un `«Environment»` appartient à ce contexte de déploiement.

Un `«Environment»` N'EST PAS une cible de déploiement : il ne s'exécute pas et n'exécute rien.

Un `«Runtime»` (`UML::Node`) est un **environnement d'exécution logiciel logique** (`RU-001`).

Il n'est pas nécessairement une machine physique.

Ses `requirements` décrivent ses exigences d'exécution (`RU-002`).

---

## 3. Placement au niveau type (mapping canonique)

Un élément architectural existant placé sur un `«Runtime»` est représenté par :

```text
UML::Deployment
  élément architectural existant ──► «Runtime»
```

Sémantique Knowhere :

> l'élément architectural s'exécute sur ce Runtime.

L'élément représenté est l'élément existant du modèle.

Il NE DOIT PAS être dupliqué pour être déployé.

Un même élément PEUT être placé sur plusieurs Runtimes, et un Runtime PEUT accueillir plusieurs éléments.

### 3.1 Dérogation UML 2.5 délibérée (SB-1)

En UML 2.5 strict, un `Deployment` relie une cible de déploiement (`Node`, `InstanceSpecification`) à un **artefact déployé** (`Artifact`, `InstanceSpecification`).

Un `Component` n'est pas un artefact déployé.

Knowhere interprète **délibérément** un `Deployment` direct entre un élément architectural et un `«Runtime»` comme un **placement au niveau type**.

Cette interprétation est un raccourci architectural Knowhere.

Elle n'est PAS la sémantique de déploiement UML 2.5 stricte.

Justification :

- Knowhere modélise par défaut au niveau type (`MM-006`) ;
- le déploiement UML 2.5 strict par instances fait passer le modèle au niveau occurrence et ajoute des instances accidentelles dans le cas architectural courant ;
- le déploiement par `Artifact` exige une `Manifestation` vers l'élément, absente de l'outil de modélisation actuel, ce qui empêche de retrouver l'élément déployé ;
- le `Deployment` direct est persisté de manière déterministe et préserve l'identité de l'élément.

Cette dérogation est **étroite** : elle ne vaut que pour un `Deployment` dont la cible est un `«Runtime»`.

---

## 4. Placement au niveau occurrence

Lorsque le modélisateur veut **intentionnellement** décrire des occurrences concrètes (`MM-006`), il PEUT utiliser :

```text
InstanceSpecification (classifier → élément architectural existant)
    ── UML::Deployment ──►
InstanceSpecification de Node (classifier → «Runtime»)
```

Sémantique :

> cette occurrence de l'élément s'exécute sur cette occurrence du Runtime.

Les classifiers des instances DOIVENT référencer les éléments existants.

Les instances NE DOIVENT PAS être créées automatiquement pour un déploiement ordinaire.

Les niveaux type et occurrence NE DOIVENT PAS être confondus lors de l'interprétation.

---

## 5. Déploiements UML hors du mapping Knowhere

Un `Deployment` UML qui ne relève ni du §3 ni du §4, par exemple un `Artifact` déployé sur un `Node` non stéréotypé, conserve sa sémantique UML.

Knowhere ne l'interdit pas et ne l'interprète pas.

---

## 6. Déploiement et structure

Un déploiement NE DOIT PAS créer, impliquer ou exiger :

- `«uses»` ;
- un Tool requis ou fourni ;
- une réalisation ;
- une orchestration ;
- toute autre dépendance structurelle.

---

## 7. Validation

### DP-V001 — Cible d'un placement de type

Un `Deployment` dont la source est un élément architectural Knowhere DOIT avoir pour cible un `«Runtime»`. Sinon : **erreur**.

### DP-V002 — Environment n'est pas une cible

Un `Deployment` dont la cible est un `«Environment»` est une **erreur**.

### DP-V003 — Extrémités résolues

Un `Deployment` dont la source ou la cible n'est pas un élément du modèle est une **erreur**.

### DP-V004 — Placement d'occurrence

Dans un `Deployment` entre instances, une instance sans classifier résolu est une **erreur**.

Lorsque le classifier de l'instance source est un élément Knowhere, le classifier de l'instance cible DOIT être un `«Runtime»`. Sinon : **erreur**.

---

## 8. Décisions

### DP-001 — Le placement de type utilise `UML::Deployment` direct vers un `«Runtime»`

Dérogation UML 2.5 délibérée et étroite (§3.1).

**Statut : APPROUVÉ** (décision des Gardiens SB-1, 2026-10-08)

### DP-002 — Le placement d'occurrence par instances reste disponible sans être le défaut

**Statut : APPROUVÉ** (décision des Gardiens SB-1, 2026-10-08)

### DP-003 — Le déploiement par Artifact n'est pas un mapping Knowhere

**Statut : APPROUVÉ** (décision des Gardiens SB-1, 2026-10-08)

### DP-004 — Environment regroupe par appartenance et n'est pas une cible de déploiement

Aucune relation `contains` n'est introduite.

**Statut : APPROUVÉ** (décision des Gardiens SB-1, 2026-10-08)

### DP-005 — Le déploiement ne crée pas de structure

**Statut : APPROUVÉ** (décision des Gardiens SB-1, 2026-10-08)

---

**Fin du document v0.1**
