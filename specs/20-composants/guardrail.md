# Knowhere — Composant Guardrail

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `20-composants/agent` v0.2  
**Identifiant du concept :** `guardrail`

---

## 1. Définition normative

Un **Guardrail** est un composant actif chargé de contrôler une entrée, une sortie, une décision ou une action afin de vérifier ou faire respecter une règle, une politique ou un objectif de sûreté.

Un Guardrail peut notamment :

- autoriser ;
- bloquer ;
- signaler ;
- transformer ;
- rediriger ;
- demander une escalade ou une validation.

Un Guardrail n'est pas la règle elle-même.

La règle appartient au concept `Policy` ou à une contrainte UML.

---

## 2. Quand créer un Guardrail

Un Guardrail doit être représenté uniquement lorsqu'il existe comme **élément architectural identifiable**.

Exemple :

```text
Agent
  ↓
«Guardrail»
PIIFilter
  ↓
External System
```

À l'inverse, si une règle est simplement imposée à un Agent :

```text
L'Agent NE DOIT PAS transmettre de données personnelles.
```

une `Policy` ou une contrainte peut suffire.

Knowhere ne doit pas créer un composant Guardrail pour chaque règle.

---

## 3. Mapping UML

Mapping :

```text
UML::Component + «Guardrail»
```

Justification :

- il représente une unité logicielle active ;
- il peut être partagé par plusieurs composants ;
- il peut avoir des interfaces ;
- il peut être déployé séparément ;
- son implémentation peut être déterministe ou utiliser une capacité d'IA.

**Décision approuvée (`GR-001`) : `Guardrail` étend `UML::Component`.**

---

## 4. Propriétés

### 4.1 `controlObjective`

**Type :** `string`  
**Statut :** obligatoire

Décrit ce que le Guardrail doit contrôler.

Exemples :

```text
Empêcher la transmission de données personnelles vers des services externes.
```

```text
Bloquer les réponses contenant un contenu interdit par la politique de sécurité.
```

`controlObjective` décrit l'intention du contrôle et non son algorithme.

---

## 5. Relation avec Policy

Un Guardrail peut faire respecter une ou plusieurs `Policy`.

Exemple conceptuel :

```text
«Policy»
NoPIIExternal
        ▲
        │ enforced by
        │
«Guardrail»
PIIFilter
```

La relation exacte doit réutiliser UML avant d'introduire une relation Knowhere dédiée.

---

## 6. Agent ou Guardrail ?

Un composant de contrôle qui utilise de l'IA n'est pas automatiquement un Agent.

S'il poursuit une mission autonome et possède une latitude comportementale significative au sens de la spécification `Agent`, il peut être plus correct de le modéliser comme un Agent dont la mission est le contrôle.

Knowhere doit éviter de multiplier les stéréotypes lorsque cela n'apporte pas de valeur.

---

## 7. Validation

### GR-V001 — Métaclasse

`«Guardrail»` s'applique à `UML::Component`.

### GR-V002 — Nom

Le Component doit avoir un nom non vide.

### GR-V003 — Control objective

`controlObjective` doit être défini et non vide.

---

## 8. Décisions

### GR-001 — Guardrail = UML Component + «Guardrail»

**Statut : APPROUVÉ**

### GR-002 — Guardrail est un mécanisme actif, Policy est la règle

**Statut : APPROUVÉ**

### GR-003 — Un Guardrail n'est créé que s'il existe architecturalement

**Statut : APPROUVÉ**

---

**Fin du document v0.1**
