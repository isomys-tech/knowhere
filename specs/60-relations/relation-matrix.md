# Knowhere — Matrice initiale des relations

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Dépend de :** `60-relations/relations` v0.1

---

## 1. Objet

Cette matrice indique le mécanisme recommandé pour les relations structurelles les plus fréquentes.

Elle n'a pas pour objectif d'interdire toute relation UML non listée.

Elle sert :

- à guider l'utilisateur ;
- à guider l'extension StarUML ;
- à donner à l'IA d'implémentation une interprétation cohérente du modèle.

---

## 2. Matrice

| Source | Cible | Sémantique | Mapping recommandé | Statut |
|---|---|---|---|---|
| Agent | Model | utilise | `Dependency «uses»` | approuvé (RE-002) |
| Agent | Tool | requiert une capacité | Required Interface | approuvé (RE-003) |
| Agent | Memory | utilise | `Dependency «uses»` | approuvé (RE-002) |
| Agent | Knowledge Base | utilise | `Dependency «uses»` | approuvé (RE-002) |
| Agent | Prompt | utilise | `Dependency «uses»` | approuvé (RE-002) |
| Agent | Agent | dépend structurellement | `Dependency «uses»` si nécessaire | approuvé (RE-002) |
| MCP Server | Tool | fournit/réalise | Provided Interface / Interface Realization | approuvé (RE-004) |
| External System | Tool | fournit/réalise | Provided Interface / Interface Realization | approuvé (RE-004) |
| Memory | Data Store | utilise pour persistance | `Dependency «uses»` | approuvé (RE-002) |
| Knowledge Base | Data Store | utilise pour stockage | `Dependency «uses»` | approuvé (RE-002) |
| Guardrail | Policy | fait respecter | `Dependency «enforces»` | approuvé (RE-005) |
| Guardrail | Model | utilise | `Dependency «uses»` | approuvé (RE-002) |
| Guardrail | Tool | requiert | Required Interface | approuvé (RE-003) |
| Router | Agent | peut utiliser/router vers | `Dependency «uses»` si dépendance structurelle | approuvé (RE-002) |
| Router | Model | utilise | `Dependency «uses»` | approuvé (RE-002) |
| Orchestrator | Agent | utilise/coordonne | `Dependency «uses»` | approuvé (RE-002) |
| Orchestrator | Tool | requiert | Required Interface | approuvé (RE-003) |
| Implementation Component | Logical Component | réalise | `Component Realization` lorsque sémantiquement correct | proposé |
| Policy | élément contraint | contraint | mécanisme UML Constraint | approuvé (CO-005) |
| Human | Use Case | participe | Association UML | proposé |
| Human | comportement | participe | mécanisme UML du diagramme | proposé |

---

Le statut `approuvé` renvoie à la décision qui couvre le mapping. Les lignes au statut `proposé` ne sont couvertes par aucune décision approuvée.

### 2.1 Placement d'exécution (non structurel)

Le déploiement n'est pas une relation structurelle (`DP-005`). Il est rappelé ici pour orienter l'utilisateur ; sa définition est `40-deploiement/deployment.md`.

| Source | Cible | Sémantique | Mapping | Statut |
|---|---|---|---|---|
| Élément architectural Knowhere (y compris `«Prompt»`) | `«Runtime»` | s'exécute sur (niveau type) | `Deployment` direct — dérogation UML 2.5 délibérée (SB-1) | approuvé (RE-006, DP-001) |
| Instance d'un élément Knowhere | Instance d'un `«Runtime»` | occurrence s'exécutant sur une occurrence | `Deployment` entre instances | approuvé (DP-002) |

Le déploiement d'un `Artifact` UML ordinaire sur un `Node` n'est pas un mapping Knowhere et conserve sa sémantique UML (`DP-003`).

---

## 3. Relations volontairement absentes

La matrice n'introduit pas :

```text
communicatesWith
routesTo
orchestrates
contains
runsOn
hasModel
hasTool
hasMemory
```

lorsqu'un mécanisme UML existant ou une relation plus générique correctement sémantique suffit.

---

## 4. Dynamic first

Si une information décrit principalement un scénario d'exécution, elle doit préférentiellement être modélisée dans une vue comportementale.

Exemple :

```text
Agent A appelle Agent B puis Agent C
```

ne doit pas automatiquement produire :

```text
A «uses» B
A «uses» C
```

si ces dépendances ne font pas partie de l'architecture structurelle stable.

---

## 5. Évolution

Une relation spécialisée peut être ajoutée ultérieurement si :

1. la sémantique est fréquente ;
2. elle ne peut pas être déduite proprement d'UML ;
3. elle apporte une information utile à l'IA d'implémentation ;
4. elle simplifie réellement le modèle.

---

**Fin du document v0.1**
