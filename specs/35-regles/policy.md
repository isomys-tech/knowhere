# Knowhere — Règle Policy

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3  
**Identifiant du concept :** `policy`

---

## 1. Définition normative

Une **Policy** représente une règle normative réutilisable que le système ou une partie du système doit respecter.

Exemples :

```text
Les données personnelles NE DOIVENT PAS être transmises à un fournisseur externe.
```

```text
Toute dépense supérieure à 1 000 EUR DOIT recevoir une approbation humaine.
```

Une Policy est une contrainte.

Elle ne représente pas une simple préférence.

---

## 2. Mapping UML

Mapping :

```text
UML::Constraint + «Policy»
```

Knowhere réutilise la propriété UML `specification` pour porter la règle.

Il n'est donc pas nécessaire de créer une propriété Knowhere `rule` qui dupliquerait UML.

---

## 3. Scope

Une Policy peut contraindre :

- un Agent ;
- un Tool ;
- un Component ;
- un workflow ;
- une interaction ;
- un package ou ensemble d'éléments ;
- le système complet.

Le mécanisme de rattachement doit utiliser les capacités UML de Constraint autant que possible.

---

## 4. Policy et Guardrail

La distinction est :

```text
Policy
→ règle à respecter

Guardrail
→ composant actif pouvant faire respecter une règle
```

Une Policy peut exister sans Guardrail.

Un Guardrail peut appliquer plusieurs Policies.

---

## 5. Validation

### PO-V001 — Métaclasse

`«Policy»` s'applique à `UML::Constraint`.

### PO-V002 — Specification

La `specification` UML doit être définie et non vide.

---

## 6. Décisions

### PO-001 — Policy = UML Constraint + «Policy»

**Statut : APPROUVÉ**

### PO-002 — La règle utilise `Constraint.specification`

**Statut : APPROUVÉ**

### PO-003 — Policy représente une exigence normative, pas une préférence

**Statut : APPROUVÉ**

---

**Fin du document v0.1**
