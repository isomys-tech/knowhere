# Knowhere — Composant Tool

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.2  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `20-composants/agent` v0.2  
**Identifiant du concept :** `tool`

---

## 1. Définition normative

Un **Tool** représente une capacité callable qu'un Agent peut utiliser pour observer, rechercher, calculer, lire, écrire ou agir sur un système.

Un Tool décrit **ce qui peut être invoqué**, pas nécessairement le composant qui l'implémente.

Exemples :

- rechercher sur le Web ;
- lire un fichier ;
- envoyer un e-mail ;
- interroger une base de données ;
- créer une tâche ;
- appeler une API métier.

---

## 2. Mapping UML

Mapping :

```text
UML::Interface + «Tool»
```

Justification :

- un Tool représente d'abord un contrat/capacité ;
- un Agent peut requérir cette capacité ;
- un composant peut fournir cette capacité ;
- UML fournit déjà les notions d'interface requise, d'interface fournie et de réalisation.

Cette approche évite de confondre :

```text
Tool = capacité
```

avec :

```text
Service / MCP Server / External System = implémentation ou fournisseur de la capacité
```

**Décision approuvée (`TO-001`) : `Tool` étend `UML::Interface`.**

---

## 3. Propriétés

### 3.1 `capability`

**Type :** `string`  
**Statut :** obligatoire

Décrit la capacité fournie par le Tool en termes fonctionnels.

Exemple :

```text
Permet de rechercher des informations publiques sur le Web.
```

ou :

```text
Permet de créer et mettre à jour des tâches dans le système de gestion de projet.
```

### 3.2 Contrat détaillé

Les opérations, paramètres et types de retour doivent utiliser les mécanismes UML de l'Interface lorsqu'un niveau de détail technique est nécessaire.

Knowhere ne doit pas recopier dans des Tags ce qu'UML représente déjà correctement par :

- Operation ;
- Parameter ;
- type de retour ;
- exception ou contrainte documentée.

---

## 4. Tool et implémentation

Un même Tool peut avoir plusieurs implémentations.

Exemple :

```text
«Tool»
WebSearch
```

peut être fourni par :

- une API de recherche ;
- un MCP Server ;
- un service interne ;
- une fonction locale.

Le modèle peut laisser le fournisseur non spécifié.

Dans ce cas, l'IA d'implémentation choisit une solution compatible avec les contraintes du projet.

---

## 5. Relations

Relations UML à privilégier :

- Agent **requiert** un Tool ;
- Component **fournit** ou **réalise** un Tool ;
- un Tool peut être fourni par un MCP Server ou un External System.

Knowhere ne doit pas créer une relation `uses-tool` si l'utilisation des interfaces requises/fournies UML suffit de manière simple.

---

## 6. Effets et sécurité

Un Tool peut produire des effets externes importants.

Exemples :

- envoyer un e-mail ;
- modifier une base ;
- effectuer un paiement ;
- supprimer un fichier.

Ces effets ne justifient pas automatiquement de nouvelles propriétés génériques dans `Tool`.

Les contraintes de sécurité, d'approbation et d'autorisation doivent être représentées par les mécanismes de contraintes ou de comportement appropriés.

---

## 7. Validation

### TO-V001 — Métaclasse

`«Tool»` s'applique à `UML::Interface`.

### TO-V002 — Nom

L'Interface doit avoir un nom non vide.

### TO-V003 — Capability

`capability` doit être défini et non vide.

---

## 8. Décisions

### TO-001 — Tool = UML Interface + «Tool»

**Statut : APPROUVÉ**

### TO-002 — Un Tool représente une capacité, pas son serveur

**Statut : APPROUVÉ**

### TO-003 — Le contrat détaillé utilise les opérations UML

**Statut : APPROUVÉ**

### TO-004 — Une implémentation de Tool peut rester libre

**Statut : APPROUVÉ**

---

## 9. Question résolue

### Q-TO-001 — `capability` est-elle nécessaire si les opérations suffisent ?

Décision :

**Oui.**

`capability` donne à l'humain et à l'IA d'implémentation une description sémantique de haut niveau, tandis que les opérations décrivent le contrat technique lorsque ce niveau de détail est nécessaire.

**Statut : RÉSOLU.**




---

**Fin du document v0.2**
