# Knowhere — Déploiement Environment

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3  
**Identifiant du concept :** `environment`

---

## 1. Définition normative

Un **Environment** représente un contexte de déploiement regroupant les éléments qui appartiennent à un même environnement opérationnel.

Exemples :

- Development ;
- Test ;
- Staging ;
- Production.

L'Environment n'est pas un Runtime.

Un Environment peut contenir plusieurs Nodes, Runtime, Data Stores et autres éléments déployés.

Il regroupe son contenu par appartenance UML et n'est pas une cible de déploiement (`40-deploiement/deployment.md`, `DP-004`).

---

## 2. Mapping UML

Mapping :

```text
UML::Package + «Environment»
```

Justification :

- l'Environment sert principalement à organiser un ensemble d'éléments ;
- UML Package fournit déjà un mécanisme de regroupement ;
- aucun nouveau conteneur graphique Knowhere n'est nécessaire.

---

## 3. Propriétés

### 3.1 `kind`

**Type :** `enum`  
**Statut :** optionnel  
**Valeur par défaut :** aucune

Valeurs initiales :

```text
development
test
staging
production
other
```

Le nom du Package peut suffire.

`kind` est utile lorsque l'on souhaite une interprétation machine déterministe.

---

## 4. Validation

### EN-V001 — Métaclasse

`«Environment»` s'applique à `UML::Package`.

### EN-V002 — Kind

Si `kind` est défini, il doit appartenir au vocabulaire autorisé.

---

## 5. Décisions

### EN-001 — Environment = UML Package + «Environment»

**Statut : APPROUVÉ**

### EN-002 — `kind` est optionnel

**Statut : APPROUVÉ**

---

**Fin du document v0.1**
