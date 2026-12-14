# Knowhere — Déploiement Runtime

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3  
**Identifiant du concept :** `runtime`

---

## 1. Définition normative

Un **Runtime** représente un environnement d'exécution logiciel sur lequel des éléments de la solution sont exécutés.

Exemples :

- conteneur applicatif ;
- runtime Python ;
- plateforme serverless ;
- runtime local d'un modèle ;
- environnement d'exécution d'un framework agentique.

---

## 2. Mapping UML

Mapping StarUML :

```text
UML::Node + «Runtime»
```

Le stéréotype précise que ce Node représente un environnement d'exécution logiciel et non un équipement physique générique.

Ce choix reste volontairement compatible avec les éléments de Deployment Diagram exposés par StarUML.

---

## 3. Propriétés

### 3.1 `requirements`

**Type :** `string`  
**Statut :** optionnel

Décrit des contraintes d'exécution importantes sans imposer inutilement une technologie.

Exemples :

```text
Doit disposer d'un accès GPU.
```

```text
Doit fonctionner dans l'infrastructure on-premise.
```

```text
Doit supporter l'exécution isolée de plusieurs Agents.
```

---

## 4. Déploiement

Des Components et Artifacts peuvent être déployés sur un Runtime lorsque ce niveau de détail apporte une valeur.

Le mapping du déploiement est défini dans `40-deploiement/deployment.md`.

Knowhere n'impose pas de Deployment Diagram à tout projet.

---

## 5. Validation

### RU-V001 — Métaclasse

`«Runtime»` s'applique à `UML::Node`.

### RU-V002 — Nom

Le Node doit avoir un nom non vide.

---

## 6. Décisions

### RU-001 — Runtime = UML Node + «Runtime»

**Statut : APPROUVÉ**

### RU-002 — `requirements` est optionnel

**Statut : APPROUVÉ**

### RU-003 — Le déploiement reste optionnel

**Statut : APPROUVÉ**

---

## 7. Question ouverte

### Q-RU-001 — Raffiner vers UML ExecutionEnvironment ?

UML possède la notion d'Execution Environment.

La première implémentation StarUML est volontairement définie sur `Node` tant que le support exact et l'ergonomie d'`ExecutionEnvironment` n'ont pas été vérifiés dans l'outil.

**Recommandation : conserver `Node + «Runtime»` pour la première implémentation.**

---

**Fin du document v0.1**
