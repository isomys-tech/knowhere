# Knowhere — Composant External System

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.2  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3  
**Identifiant du concept :** `external-system`

---

## 1. Définition normative

Un **External System** représente un système logiciel situé hors de la responsabilité directe de la solution modélisée mais avec lequel celle-ci interagit.

Exemples :

- ERP ;
- CRM ;
- système bancaire ;
- API SaaS ;
- service tiers ;
- application corporate existante.

Le concept permet de rendre explicite la frontière entre la solution agentique et les systèmes qu'elle consomme ou influence.

---

## 2. Mapping UML

Mapping principal :

```text
UML::Component + «ExternalSystem»
```

Justification :

- il s'agit d'un système logiciel architecturalement identifiable ;
- il peut fournir ou requérir des interfaces ;
- il peut participer à des dépendances et interactions ;
- sa mise en œuvre interne n'appartient pas nécessairement au périmètre de la solution.

Dans un Use Case Diagram, un système externe peut également être représenté comme un acteur selon les règles UML du point de vue concerné.

Cela ne doit pas créer deux définitions sémantiques indépendantes du même système.

---

## 3. Propriétés

Aucune propriété Knowhere obligatoire supplémentaire n'est proposée.

Le nom UML du Component doit suffire pour un modèle minimal.

Une description UML ou une contrainte peut être ajoutée lorsque le rôle du système externe n'est pas évident.

Conformément à KISS, Knowhere n'ajoute pas de propriété uniquement pour remplir une fiche descriptive.

---

## 4. Frontière de responsabilité

`ExternalSystem` signifie :

> ce système est externe au périmètre de responsabilité principal de la solution modélisée.

Cela ne signifie pas nécessairement :

- qu'il appartient à une autre entreprise ;
- qu'il est sur Internet ;
- qu'il est un produit SaaS ;
- qu'il n'est pas maîtrisé techniquement.

Un système corporate existant peut être externe au projet tout en appartenant à la même organisation.

---

## 5. Relations

Un External System peut :

- fournir un Tool ;
- fournir ou consommer une Interface ;
- échanger des informations avec un Agent ;
- être invoqué via un MCP Server ;
- alimenter une Knowledge Base ;
- être représenté dans des interactions dynamiques.

Les relations UML adaptées doivent être réutilisées.

---

## 6. Validation

### ES-V001 — Métaclasse

`«ExternalSystem»` s'applique à `UML::Component`.

### ES-V002 — Nom

Le Component doit avoir un nom non vide.

---

## 7. Décisions

### ES-001 — External System = UML Component + «ExternalSystem»

**Statut : APPROUVÉ**

### ES-002 — Aucune propriété spécifique obligatoire

**Statut : APPROUVÉ**

### ES-003 — External signifie hors périmètre de responsabilité, pas nécessairement hors organisation

**Statut : APPROUVÉ**

---

## 8. Question résolue

### Q-ES-001 — Faut-il formaliser le périmètre système ?

Knowhere pourrait ultérieurement utiliser Packages, boundaries ou un mécanisme équivalent pour définir explicitement la solution modélisée.

Décision :

**Ne pas ajouter de mécanisme Knowhere spécifique tant que les mécanismes UML existants suffisent.**

**Statut : RÉSOLU.**


---

**Fin du document v0.2**
