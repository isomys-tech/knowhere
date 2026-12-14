# Knowhere — Relations

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; spécifications des concepts Knowhere  
**Objet :** Définir la sémantique des relations utilisables dans un modèle Knowhere.

---

## 1. Principe général

Une relation Knowhere doit exprimer une **sémantique architecturale identifiable**.

Knowhere ne doit pas introduire une flèche générique équivalente à :

```text
connects-to
```

uniquement pour relier deux blocs.

Avant d'introduire une relation Knowhere, il faut vérifier si UML fournit déjà une relation ou un mécanisme adapté.

Ordre de préférence :

```text
1. relation UML standard
2. relation UML standard + stéréotype Knowhere
3. nouvelle construction uniquement si les deux premières solutions sont insuffisantes
```

---

## 2. Relations structurelles et comportementales

Knowhere distingue :

### 2.1 Relations structurelles

Elles décrivent une dépendance ou un contrat relativement stable entre éléments du modèle.

Exemples :

- un Agent utilise un Model ;
- un Agent requiert un Tool ;
- un MCP Server fournit un Tool ;
- une Memory utilise un Data Store.

Le déploiement n'est pas une relation structurelle Knowhere : il décrit un placement d'exécution (`40-deploiement/deployment.md`, `DP-005`).

### 2.2 Relations comportementales

Elles décrivent ce qui se passe pendant une interaction ou une exécution.

Exemples :

- Message dans un Sequence Diagram ;
- Control Flow dans une Activity ;
- Object Flow dans une Activity ;
- Transition dans une State Machine.

Knowhere ne doit pas transformer automatiquement une relation comportementale en dépendance structurelle.

Le fait que :

```text
Agent A envoie un message à Agent B
```

dans un scénario ne signifie pas nécessairement qu'une nouvelle relation structurelle Knowhere doit être créée entre A et B.

---

## 3. Relation `uses`

### 3.1 Sémantique

`uses` exprime qu'un élément dépend fonctionnellement d'un autre élément pour remplir sa responsabilité.

Mapping :

```text
UML::Dependency + «uses»
```

Le stéréotype est utilisé afin de rendre la sémantique plus précise qu'une Dependency UML générique.

### 3.2 Direction

La direction est :

```text
consumer
   │
   └──«uses»──> supplier
```

Exemple :

```text
«Agent»
ResearchAgent
   │
   └──«uses»──> «Model»
                 ReasoningModel
```

### 3.3 Utilisations prévues

`uses` peut notamment relier :

- Agent → Model ;
- Agent → Memory ;
- Agent → Knowledge Base ;
- Agent → Prompt ;
- Memory → Data Store ;
- Knowledge Base → Data Store ;
- Guardrail → Model ou Tool lorsque nécessaire ;
- Orchestrator → composants qu'il invoque.

### 3.4 KISS

`uses` ne doit pas être utilisé lorsqu'un mécanisme UML plus précis existe.

Exemple :

```text
Agent → Tool
```

doit préférer le mécanisme d'Interface requise plutôt qu'une simple Dependency `«uses»`.

---

## 4. Tool requis

Un `Tool` est défini comme :

```text
UML::Interface + «Tool»
```

Un composant qui consomme un Tool doit utiliser le mécanisme UML d'**Interface requise** lorsque cette représentation est pertinente.

Sémantique :

```text
Component requires Tool
```

Exemple :

```text
«Agent»
ResearchAgent
      requires
         ○---- «Tool»
               WebSearch
```

La notation graphique exacte reste celle d'UML/StarUML.

Knowhere ne crée pas une relation parallèle `«requiresTool»`.

---

## 5. Tool fourni

Un composant fournissant un Tool doit utiliser les mécanismes UML :

- Provided Interface ;
- Interface Realization ;

selon la vue utilisée.

Exemple :

```text
«MCPServer»
WebMCP
   │
   └── realizes ──> «Tool»
                     WebSearch
```

Le Tool représente le contrat.

Le MCP Server, External System ou autre Component représente l'élément qui fournit ce contrat.

---

## 6. `realizes`

Lorsque la relation UML standard `Interface Realization` ou `Component Realization` exprime correctement le besoin, Knowhere la réutilise sans stéréotype supplémentaire.

Exemples possibles :

```text
MCP Server → Tool
External System → Tool
```

ou, lorsqu'une implémentation concrète réalise explicitement un composant logique :

```text
Implementation Component → Logical Component
```

La relation ne doit être utilisée que si la sémantique UML de réalisation est réellement correcte.

---

## 7. Relation `enforces`

### 7.1 Sémantique

`enforces` exprime qu'un mécanisme actif est responsable de faire respecter une Policy.

Mapping :

```text
UML::Dependency + «enforces»
```

Direction :

```text
enforcement mechanism
        │
        └──«enforces»──> Policy
```

Exemple :

```text
«Guardrail»
PIIFilter
   │
   └──«enforces»──> «Policy»
                     NoPIIExternal
```

### 7.2 Usage

`enforces` est optionnelle.

Une Policy peut exister sans Guardrail.

Un Guardrail peut faire respecter plusieurs Policies.

Cette relation ne remplace pas le fait que la Policy contraint les éléments concernés.

---

## 8. Contraintes

Une Constraint ou Policy n'a pas besoin d'une relation graphique Knowhere spécifique pour s'appliquer à un élément.

Knowhere réutilise le mécanisme UML de Constraint et ses éléments contraints.

Une Policy peut donc contraindre :

- un Component ;
- un Agent ;
- une relation ;
- un Artifact ;
- un workflow ;
- un Package ;
- tout autre élément UML compatible.

Le stéréotype `«enforces»` décrit éventuellement le mécanisme qui fait respecter la Policy, pas son scope normatif.

---

## 9. Déploiement

Knowhere réutilise :

```text
UML::Deployment
```

pour représenter qu'un élément architectural s'exécute sur un `«Runtime»`.

Ce placement n'est pas une relation structurelle : il ne crée, n'implique ni n'exige aucune dépendance (`DP-005`).

Aucun stéréotype `«runsOn»` n'est introduit tant que `Deployment` exprime correctement le besoin.

Exemple :

```text
«Agent»
ResearchAgent
    │
    └── Deployment ──> «Runtime»
                        AgentRuntime
```

Le mapping détaillé est défini dans `40-deploiement/deployment.md`.

Un `Deployment` direct d'un élément architectural vers un `«Runtime»` est un **placement au niveau type**. C'est une dérogation UML 2.5 délibérée et étroite (`DP-001`, décision des Gardiens SB-1).

Le placement d'occurrences par instances reste possible (`DP-002`).

Le déploiement d'un `Artifact` UML ordinaire sur un `Node` n'est pas un mapping Knowhere : il conserve sa sémantique UML (`DP-003`).

---

## 10. Containment

Knowhere réutilise les mécanismes UML de containment.

Exemples :

- Environment contient des éléments de déploiement ;
- Package contient des éléments de modèle ;
- un élément logique peut être contenu dans un Package.

Aucune relation Knowhere `contains` n'est introduite.

---

## 11. Communications et interactions

Knowhere ne crée pas de relation structurelle générique `communicatesWith`.

Les interactions doivent être représentées avec le diagramme UML adapté lorsqu'elles ont une dimension comportementale.

### Sequence Diagram

Utiliser :

```text
Message
```

Le mapping détaillé des interactions est défini dans `45-mappings-uml/interaction.md`.

### Activity Diagram

Utiliser :

```text
Control Flow
Object Flow
```

### State Machine Diagram

Utiliser :

```text
Transition
```

Le mapping détaillé des machines à états est défini dans `45-mappings-uml/state-machine.md`.

Une Dependency structurelle peut être ajoutée uniquement si l'architecture possède réellement cette dépendance au-delà d'un scénario particulier.

---

## 12. Router

Un Router peut avoir des dépendances structurelles vers les destinations qu'il est capable d'utiliser.

La logique de sélection elle-même doit être représentée :

- par son `mission` à haut niveau ;
- ou par un Activity / autre diagramme comportemental lorsque le détail est nécessaire.

Knowhere ne crée pas une relation `routesTo` dans cette version.

---

## 13. Orchestrator

Un Orchestrator peut utiliser plusieurs composants.

La relation structurelle peut utiliser `«uses»`.

Le séquencement ou la coordination détaillée doit être représenté par une Activity ou un autre diagramme comportemental.

Knowhere ne crée pas une relation `orchestrates` dans cette version.

---

## 14. Human

La participation d'un `Actor «Human»` doit utiliser les relations UML propres au diagramme concerné.

Exemples :

- Association dans un Use Case Diagram ;
- participation à une Activity ;
- interaction dans un Sequence Diagram.

Knowhere ne crée pas une relation générique `interactsWithHuman`.

---

## 15. Prompt

Lorsqu'un Prompt est explicitement modélisé comme Artifact :

```text
Agent ──«uses»──> Prompt
```

est une représentation structurelle possible.

Si le Prompt est un détail interne d'implémentation et n'apparaît pas comme Artifact architectural, aucune relation n'est nécessaire.

---

## 16. Règles de direction

Une relation Knowhere doit avoir une direction sémantique stable.

### `«uses»`

```text
consumer → supplier
```

### `«enforces»`

```text
enforcement mechanism → Policy
```

Pour les relations UML standard, Knowhere conserve leur sémantique UML.

L'extension StarUML ne doit pas inverser artificiellement les relations uniquement pour obtenir un rendu graphique jugé plus esthétique.

---

## 17. Relations interdites ou suspectes

L'extension Knowhere devrait pouvoir signaler progressivement les relations manifestement incohérentes.

Exemples :

```text
Tool «uses» Agent
```

sans justification ;

```text
Policy «enforces» Guardrail
```

direction inversée ;

```text
Agent InterfaceRealization Model
```

alors que Model n'est pas une Interface.

La validation doit rester progressive et ne pas empêcher les usages UML légitimes non prévus par Knowhere sans raison solide.

---

## 18. Décisions

### RE-001 — Pas de relation générique `connects-to`

**Statut : APPROUVÉ**

### RE-002 — `uses = UML::Dependency + «uses»`

**Statut : APPROUVÉ**

### RE-003 — Tool requis utilise les interfaces requises UML

**Statut : APPROUVÉ**

### RE-004 — Tool fourni utilise Provided Interface / Interface Realization

**Statut : APPROUVÉ**

### RE-005 — `enforces = UML::Dependency + «enforces»`

**Statut : APPROUVÉ**

### RE-006 — Deployment reste `UML::Deployment`

**Statut : APPROUVÉ**

### RE-007 — Les interactions dynamiques utilisent les relations UML comportementales

**Statut : APPROUVÉ**

### RE-008 — Pas de `routesTo`, `orchestrates` ou `communicatesWith` dans cette version

**Statut : APPROUVÉ**

---

**Fin du document v0.1**
