# Knowhere — Acteur Human

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3  
**Identifiant du concept :** `human`

---

## 1. Définition normative

Un **Human** représente une personne ou un rôle humain qui interagit avec le système modélisé.

Knowhere rend cette nature humaine explicite afin :

- d'améliorer la lisibilité pour l'utilisateur ;
- de distinguer sans ambiguïté un acteur humain d'un système externe ou d'un autre acteur non humain ;
- de fournir à l'IA d'implémentation une information sémantique déterministe.

---

## 2. Mapping UML

Mapping :

```text
UML::Actor + «Human»
```

Knowhere réutilise donc `Actor` et n'introduit pas un nouveau type graphique.

Le stéréotype ajoute uniquement la sémantique :

```text
cet Actor est humain
```

---

## 3. Propriétés

Aucune propriété spécifique obligatoire n'est proposée.

Le nom de l'Actor représente généralement le rôle concerné.

Exemples :

```text
«Human»
Operator
```

```text
«Human»
Project Manager
```

```text
«Human»
Approver
```

Des propriétés supplémentaires ne doivent être ajoutées que lorsqu'un besoin réel apparaît.

---

## 4. Utilisation

Un Human peut notamment :

- initier une interaction ;
- recevoir une information ;
- fournir une information ;
- approuver ou rejeter une action ;
- participer à un Use Case ;
- participer à une interaction ou un workflow.

Le comportement reste représenté avec les mécanismes UML adaptés.

---

## 5. Validation

### HU-V001 — Métaclasse

`«Human»` s'applique à `UML::Actor`.

### HU-V002 — Nom

L'Actor doit avoir un nom non vide.

---

## 6. Décisions

### HU-001 — Human = UML Actor + «Human»

**Statut : APPROUVÉ**

### HU-002 — Aucune propriété spécifique obligatoire

**Statut : APPROUVÉ**

---

**Fin du document v0.1**
