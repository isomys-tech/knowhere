# Designing an Agentic System with Knowhere

## Modelling workflow — de l’intention au modèle implémentable

**Statut :** Proposition de révision v5 — Knowhere `0.1.0-alpha.2`\
**Mise à jour :** 19 novembre 2026\
**Nature :** Méthodologie utilisateur. Ce document explique **dans quel ordre construire un modèle Knowhere**. Il ne remplace pas `/specs`, qui reste la Source of Truth sémantique.

---

Le [glossaire Knowhere](../docs/fr/glossary.md) aide à interpréter les termes et propriétés employés dans cette procédure.

## 1. Objectif

Cette procédure répond à une question simple :

> **J’ai une idée de système agentique. Comment la transformer, étape par étape, en un modèle Knowhere suffisamment clair pour être revu par un humain et consommé par une IA d’implémentation ?**

Knowhere ne demande pas de remplir tous les concepts disponibles.

Le but est de créer **le modèle minimal qui exprime correctement l’architecture, le comportement et les contraintes utiles**.

La démarche générale est :

```text
Intent & boundary
      ↓
Static architecture
      ↓
Interactions
      ↓
Workflows
      ↓
State machines — only where useful
      ↓
Deployment — only where relevant
      ↓
Reconcile
      ↺
Validate & hand off
```

La démarche est volontairement **statique d’abord, dynamique ensuite**.

La vue statique définit **ce qui existe** et les dépendances architecturales stables.

Les vues dynamiques définissent **ce qui se passe**.

Les vues dynamiques peuvent révéler des éléments oubliés dans la vue statique. Dans ce cas, on revient au modèle statique, on le complète si nécessaire, puis on poursuit.

---

# 2. Avant StarUML — cadrer l’intention

Avant de créer le premier élément, répondre brièvement à cinq questions.

## 2.1 Quel problème le système doit-il résoudre ?

Formuler l’objectif métier ou opérationnel en une ou deux phrases.

Exemple :

> Permettre à un utilisateur de poser une question sur un produit, récupérer son contexte client, raisonner sur la documentation officielle et produire une réponse contrôlée.

## 2.2 Qui interagit avec le système ?

Identifier les personnes ou rôles humains pertinents.

Exemples :

- utilisateur ;
- opérateur ;
- approbateur ;
- administrateur.

## 2.3 Quelle est la frontière du système ?

Distinguer ce qui fait partie de la solution de ce qui lui est externe.

Exemples :

- CRM externe ;
- API SaaS ;
- ERP ;
- service d’identité ;
- base documentaire existante.

## 2.4 Quelles contraintes sont déjà imposées ?

Identifier uniquement les contraintes réelles.

Exemples :

- certaines données MUST rester locales ;
- un fournisseur de modèle est imposé ;
- une action financière MUST être approuvée par un humain ;
- une capacité MUST être disponible hors ligne.

Ne pas convertir prématurément des préférences en contraintes.

## 2.5 Quel niveau de détail est nécessaire maintenant ?

Knowhere applique la **freedom by omission** :

> Une propriété optionnelle absente signifie que l’implémentation reste libre, sauf contrainte explicite contraire.

Ne pas spécifier aujourd’hui ce qui peut rester libre sans compromettre l’architecture.

---

# 3. Étape 1 — Construire l’architecture statique

## Question à laquelle cette étape répond

> **De quoi mon système est-il composé et de quoi chaque élément dépend-il ?**

Commencer par un **Component Diagram**.

La vue statique constitue le socle du modèle. Les vues comportementales doivent réutiliser les mêmes identités architecturales.

---

## 3.1 Identifier les Humans

Créer les `«Human»` correspondant aux personnes ou rôles qui participent au système.

Exemples :

```text
«Human» Customer
«Human» Approver
```

Ne créer que les rôles ayant une importance architecturale ou comportementale.

Un Human ne crée pas, à lui seul, une dépendance structurelle vers un Agent. Sa participation sera généralement exprimée dans les vues comportementales.

---

## 3.2 Identifier les Agents

Créer un `«Agent»` lorsqu’un composant :

- poursuit une mission ;
- utilise une capacité d’IA ;
- possède une latitude comportementale ou décisionnelle.

Pour chaque Agent, définir au minimum sa `mission`.

Exemple :

```text
«Agent» SupportAgent
mission = "Answer customer support requests using approved customer and product information."
```

Ne pas modéliser comme Agent un composant déterministe uniquement parce qu’il appelle un LLM.

---

## 3.3 Identifier les Models

Créer les `«Model»` nécessaires.

Commencer par exprimer l’intention :

```text
capabilities = text,reasoning,tool-calling
requirements = "Must support structured reasoning over customer context."
```

Dans StarUML, saisir ces propriétés via :

```text
Edit Knowhere Properties...
```

Ne renseigner `provider` ou `modelId` que si le choix est réellement imposé.

---

## 3.4 Identifier les Tools

Un `«Tool»` représente une **capacité appelable**, pas son serveur ou son implémentation.

Exemples :

```text
«Tool» CRMLookup
capability = "Retrieve customer context"

«Tool» CreateTicket
capability = "Create a support ticket"
```

Si le contrat détaillé est important, utiliser les opérations UML de l’Interface.

Exemple :

```text
CRMLookup::getCustomer(customerId)
```

Dans StarUML, ajouter une opération via :

```text
Model > Add > Operation
```

---

## 3.5 Identifier Memory, Knowledge Base et Data Store

Ces trois concepts répondent à trois questions différentes :

- `«Memory»` : qu'est-ce que le système apprend, acquiert ou modifie
  pendant son exécution et doit conserver pour influencer son comportement ?

- `«KnowledgeBase»` : quelle connaissance de référence est fournie au
  système pour orienter ses décisions ?

- `«DataStore»` : par quel mécanisme technique une information est-elle
  physiquement stockée ou indexée ?

Ne pas choisir le concept à partir de la technologie utilisée.

Une base SQL n'est pas automatiquement une Knowledge Base.
Un moteur vectoriel n'est pas automatiquement une Memory.
Un document n'est pas automatiquement une Knowledge Base.

Le rôle sémantique de l'information vient avant son mécanisme de stockage.

### 3.5.1 Knowledge Base — ce qui fait référence

Utiliser `«KnowledgeBase»` pour une connaissance relativement stable,
consultée par le système pour comprendre son contexte ou prendre des décisions.

Exemples :

- vision produit ;
- mission produit ;
- architecture approuvée ;
- décisions validées ;
- documentation officielle ;
- procédures ;
- standards ;
- lessons learned validées ;
- corpus métier.

Exemple :

```text
«KnowledgeBase» ReferentielProjet
contentScope =
"Vision, mission, architecture, décisions et documentation
officielle du projet."
```

Une Knowledge Base représente la connaissance, pas nécessairement le  produit ou la technologie qui l'héberge.

Par exemple :

```
KnowledgeBase = ReferentielProjet
ExternalSystem = DocumentationPortal
```

sont deux concepts différents.

### 3.5.2 Memory — ce que le système conserve pendant son activité

Utiliser `«Memory»` pour une information acquise ou modifiée pendant\
l'exécution et qui influence les décisions suivantes.

Exemples :

- tâche en cours ;
- contexte d'une session ;
- hypothèses de travail ;
- informations collectées pendant une investigation ;
- résultats intermédiaires ;
- findings ;
- demandes de rework ;
- état courant d'un cycle ;
- expérience temporaire de résolution d'un problème.

Exemple :

```
«Memory» ContexteTravail
scope = shared
persistence = transient
```

Une Memory peut contenir une copie de travail d'informations provenant\
d'une Knowledge Base.

Par exemple, la vision produit peut être chargée dans le contexte actif\
d'un Agent afin d'orienter son raisonnement.

Cela ne transforme pas la vision elle-même en Memory.

La Source of Truth reste la Knowledge Base.

### 3.5.3 Information en cours de décision et décision validée

Distinguer l'information de travail de la connaissance validée.

Exemple :

```
proposition d'architecture
        ↓
discussion / analyse
        ↓
Memory

décision approuvée
        ↓
documentation / audit trail
        ↓
KnowledgeBase
```

Une décision peut donc exister temporairement dans une Memory pendant\
son élaboration.

Une fois validée, elle doit être persistée dans la Source of Truth\
appropriée et devient une connaissance de référence.

### 3.5.4 Learning et amélioration continue

Une observation ou une hypothèse n'est pas encore une lesson learned.

Un cycle d'amélioration peut suivre :

```
Observation
    ↓
Hypothèse de correction
    ↓
Test
    ↓
Résultat
    ↓
Lesson learned validée
```

Les éléments intermédiaires appartiennent naturellement à une Memory.

Exemple :

```
«Memory» ContexteAmelioration
scope = shared
persistence = transient
```

La lesson learned validée peut ensuite être publiée dans une\
Knowledge Base réutilisable :

```
«KnowledgeBase» TheRebellion
contentScope =
"Lessons learned validées, anti-patterns, dérives,
causes et contre-mesures réutilisables."
```

Ainsi :

```
Memory
= laboratoire

KnowledgeBase
= bibliothèque
```

### 3.5.5 Data Store — le mécanisme technique

Créer un `«DataStore»` uniquement lorsque le mécanisme de stockage possède\
une importance architecturale.

Exemples possibles :

```
«DataStore» BaseRelationnelle
dataScope = "Project operational data"

«DataStore» IndexVectoriel
dataScope = "Semantic index of project knowledge"
```

Une Memory ou une Knowledge Base peut utiliser un Data Store.

Mais ne pas imposer prématurément :

- PostgreSQL ;
- SQLite ;
- une base vectorielle ;
- un moteur de graph ;
- Cognee ;
- Redis ;
- un fournisseur SaaS ;

si le système peut fonctionner correctement sans que ce choix soit\
architecturalement contraint.

Dans ce cas, laisser le Data Store absent signifie :

> le mécanisme de stockage reste un choix d'implémentation.

### 3.5.6 Source of Truth, contexte actif et stockage

Toujours distinguer :

```
SOURCE OF TRUTH
KnowledgeBase
"Quelle information fait autorité ?"

ACTIVE CONTEXT
Memory
"Quelle information influence l'exécution en cours ?"

STORAGE
DataStore
"Comment cette information est-elle stockée techniquement ?"
```

Une même information peut traverser ces trois niveaux sans que les trois\
concepts soient équivalents.

Exemple :

```
Vision produit
      ↓
«KnowledgeBase» ReferentielProjet
      ↓
chargée pour une tâche
      ↓
«Memory» ContexteTravail
      ↓
stockée techniquement quelque part
      ↓
«DataStore» seulement si ce choix est architecturalement pertinent
```

### 3.5.7 Questions de décision

Pour chaque information, demander dans cet ordre :

1. Est-ce une connaissance de référence qui fait autorité ?\
   → `KnowledgeBase`

2. Est-ce une information acquise ou modifiée pendant l'exécution  et utilisée dans les étapes suivantes ?\
   → `Memory`

3. Est-ce que la technologie ou le mécanisme de stockage est une  décision architecturale importante ?\
   → `DataStore`

4. Si aucune de ces réponses ne justifie un nouvel élément,\
   ne rien créer.

---

## 3.6 Identifier les External Systems

Créer un `«ExternalSystem»` pour tout système situé hors de la responsabilité de la solution mais architecturalement pertinent.

Exemples :

```text
«ExternalSystem» CRM
«ExternalSystem» IdentityProvider
```

---

## 3.7 Ajouter Guardrails et Policies

Créer une `«Policy»` pour une règle normative.

Exemple :

```text
«Policy» NoExternalPII
specification = "Personal data MUST NOT be sent to a service outside the organisation."
category = privacy
```

Créer un `«Guardrail»` uniquement lorsqu’un mécanisme actif existe pour contrôler ou imposer une règle.

Exemple :

```text
«Guardrail» PIIFilter
controlObjective = "Block personal information before external model calls."
```

Puis :

```text
PIIFilter «enforces» NoExternalPII
```

Une Policy peut exister sans Guardrail.

### Portée d’une Policy

La portée fait partie de la sémantique.

Pour créer une Policy ciblée sur un élément précis, préférer :

```text
clic droit sur l’élément
→ Add Knowhere Policy
```

La Policy est alors explicitement rattachée à cet élément.

Si une Policy a été créée depuis la Toolbox, définir explicitement sa portée avec :

```text
sélectionner la Policy + les éléments concernés
→ Tools > Knowhere > Set Policy Scope from Selection
```

Une Policy créée depuis la Toolbox et laissée sans portée explicite peut s’appliquer au Package qui la contient. Ne pas supposer qu’elle vise uniquement l’élément placé visuellement à proximité.

**Important :** la portée d’une Policy n’est pas nécessairement visible sur le diagramme. Après `Set Policy Scope from Selection`, ne pas se fier au dessin pour confirmer le résultat. Vérifier la portée dans les propriétés de la Policy ou, si nécessaire, avec `mdj-inspect` en contrôlant les références `constrainedElements`.

---

## 3.8 Ajouter Router ou Orchestrator uniquement si nécessaire

Ne pas ajouter ces concepts par symétrie.

Utiliser :

- `«Router»` pour un composant architectural identifiable dont la responsabilité principale est de sélectionner une destination ou un chemin ;
- `«Orchestrator»` pour un composant runtime qui coordonne plusieurs composants, étapes ou workflows.

Une décision locale appartient normalement à une Activity.

Un simple enchaînement d’étapes est une Activity, pas un Orchestrator.

Si l’Orchestrator possède lui-même une véritable latitude comportementale ou décisionnelle pilotée par IA, il **devrait** être modélisé comme `«Agent»`.

---

## 3.9 Identifier les Prompts architecturaux

Un `«Prompt»` Knowhere représente un **artefact d’instruction stable et gouverné** du système.

Il ne représente pas automatiquement chaque system prompt, user prompt ou texte envoyé à un Model.

La première question à se poser est :

> **Ce prompt possède-t-il une identité propre dans l’architecture, ou s’agit-il seulement d’une instruction ponctuelle produite pendant l’exécution ?**

### 3.9.1 Quand créer un `«Prompt»`

Créer un `«Prompt»` lorsqu’une instruction est durablement importante pour le comportement du système et qu’elle possède son propre cycle de vie.

C’est notamment le cas lorsqu’elle est :

- réutilisée sur plusieurs exécutions ;
- versionnée ;
- revue ou approuvée ;
- auditée ;
- imposée à un Agent ;
- partagée entre plusieurs Agents ;
- modifiée indépendamment du code de l’Agent ;
- ou suffisamment importante pour qu’un changement de cette instruction modifie le comportement attendu du système.

Question de contrôle :

> **Si ce prompt change, est-ce que je considère que le comportement gouverné du système a changé ?**

Si oui, il mérite probablement une identité architecturale.



**À ce stade de la modélisation, les Prompts sont définis à haut niveau.** Leur objectif est d’identifier les artefacts de prompt qui possèdent une identité architecturale et d’en préciser l’intention. Leur contenu détaillé ne doit pas nécessairement être rédigé immédiatement.\
Les Prompts DOIVENT être revus et ajustés à la fin de la conception, lorsque les Policies, Tools, Knowledge Bases, Memory, workflows, responsabilités et règles d’escalade applicables sont stabilisés.

### 3.9.2 System prompt ou user prompt ?

Les deux peuvent être modélisés comme `«Prompt»`.

Le critère n’est pas leur rôle `system` ou `user`, mais leur **importance architecturale**.

Exemples :

```
«Prompt» CadreOperatoireCEO
intent =
"Définir le cadre de travail, les priorités et les règles permanentes
du CEO."
```

```
«Prompt» RevueCode
intent =
"Guider une revue indépendante du code, de l'architecture,
des tests et des critères d'acceptation."
```

Un system prompt stable et versionné est donc un candidat naturel.

Un user prompt réutilisable peut également l’être lorsqu’il constitue un **gabarit d’instruction gouverné** et utilisé régulièrement. Ne pas le confondre avec le `«Template»` Knowhere, qui structure un **livrable produit** par une Action.

En revanche, une demande ponctuelle telle que :

```
"Corrige le bug de la tâche #123"
```

n’est normalement pas un nouvel Artifact `«Prompt»`.

### 3.9.3 Prompt architectural et prompt runtime

Le `«Prompt»` Knowhere ne représente pas nécessairement le texte final envoyé au Model.

Le prompt runtime peut être construit dynamiquement à partir de plusieurs éléments :

```
Prompt architectural
+ mission de l'Agent
+ Policies applicables
+ Workflow courant
+ Knowledge Base
+ Memory
+ tâche courante
        ↓
prompt runtime
        ↓
Model
```

Le résultat de cet assemblage ne doit pas devenir un nouvel Artifact à chaque exécution.

Knowhere modélise l’artefact stable qui gouverne cet assemblage ou cette manière de travailler.

### 3.9.4 Distinguer Prompt des autres concepts

Avant de créer un `«Prompt»`, vérifier que l’intention n’est pas déjà mieux représentée ailleurs :

```
Agent.mission
= pourquoi l'Agent existe

Agent.behavior
= préférence ou intention générale sur sa manière d'agir

Prompt
= instruction stable, gouvernée et réutilisable

Template
= structure attendue d’un livrable d’Action

Policy / Constraint
= règle obligatoire

Activity
= ordre des actions et décisions

Tool
= capacité appelable

KnowledgeBase
= connaissance de référence

Memory
= contexte acquis ou modifié pendant l'exécution
```

En particulier :

- une règle obligatoire n’est pas un Prompt ;
- une séquence d’étapes n’est pas un Prompt ;
- une information de contexte n’est pas un Prompt ;
- un Prompt peut faire référence à ces éléments sans les remplacer.

### 3.9.5 Questions de décision

Utiliser cet arbre de décision :

```
Est-ce une instruction ponctuelle ?
→ oui : ne pas créer de «Prompt»

Sinon, est-ce principalement une règle obligatoire ?
→ oui : Policy / Constraint

Est-ce principalement une séquence d'actions ?
→ oui : Activity ou mécanisme réutilisable approprié

Est-ce principalement une connaissance ou un contexte ?
→ oui : KnowledgeBase / Memory

Est-ce seulement la mission générale de l'Agent ?
→ oui : Agent.mission / Agent.behavior

Sinon, l'instruction est-elle stable et :
- réutilisée ?
- versionnée ?
- revue ?
- auditée ?
- imposée ?
- modifiée indépendamment de l'Agent ?

→ oui : créer probablement un «Prompt»
```

### 3.9.6 Déclarer les paramètres d’entrée d’un Prompt

Utiliser StarUML 7.0.0 avec une extension Knowhere qui prend en charge [PR-004](../specs/30-artifacts/prompt.md). Un contrat actif exige `0.1.0-alpha.2`. Pour adopter PR-004 dans un modèle historique, revoir le modèle, confirmer explicitement **Tools > Knowhere > Declare Language Version…** et valider à nouveau.

1. Dans un diagramme de composants, créer un **Prompt** depuis la toolbox Knowhere et le nommer `RevueCode`.
2. Sélectionner le Prompt. Ouvrir **Tools > Knowhere > Edit Knowhere Properties…**, renseigner `intent`, cocher **Declare Prompt inputs**, puis valider. Sur un Prompt existant, relire ses attributs avant d'activer le contrat. Tous les attributs UML directement possédés deviennent alors des entrées. Désactiver le contrat conserve ces attributs dans le modèle.
3. Avec le Prompt sélectionné, ouvrir **Tools > Knowhere > Add Prompt Parameter…**. Renseigner **Name**, **Type** et **Multiplicity** pour chaque ligne ci-dessous. La commande crée un attribut UML natif et référence le type primitif UML correspondant. Les types disponibles sont `String`, `Integer` et `Boolean`.

   | Name | Type | Multiplicity |
   | --- | --- | --- |
   | `taskId` | `String` | `1` |
   | `acceptanceCriteria` | `String` | `1` |
   | `diff` | `String` | `0..1` |

   `1` signifie qu'une valeur est obligatoire. `0..1` permet d'omettre l'entrée. Chaque nom doit être unique dans le Prompt.
4. Pour modifier un paramètre, déplier le Prompt dans le **Model Explorer**, sélectionner son attribut et modifier `name`, `type` ou `multiplicity` dans le **Property Editor**. Pour `type`, sélectionner une référence vers un type primitif du modèle. Pour retirer une entrée, sélectionner son attribut dans le **Model Explorer** et utiliser **Edit > Delete From Model**.
5. Pour visualiser les paramètres, sélectionner la vue du Prompt, décocher **Format > Suppress Attributes** et activer **Format > Show Multiplicity**. Cocher **Suppress Attributes** pour masquer le compartiment. Ce choix concerne la vue. Une nouvelle vue d'un Prompt qui déclare ses entrées affiche les attributs par défaut.
6. Enregistrer le projet `.mdj`, le rouvrir et vérifier les attributs dans le **Model Explorer** et le compartiment dans le diagramme. Exécuter **Tools > Knowhere > Validate Knowhere Model**, résoudre les erreurs et examiner les avertissements.
7. Depuis la racine du dépôt Knowhere, contrôler le fichier sauvegardé avec la révision de `mdj-inspect` qui prend en charge PR-004.

   ```bash
   node staruml-extension/tools/mdj-inspect.js --qualify /chemin/vers/RevueCode.mdj
   ```

   Repérer `RevueCode` dans `elements`. Dans `inputParameters`, vérifier les trois entrées dans l’ordre, leurs identifiants UML, le type normalisé `string` et les valeurs `required` (`true`, `true`, `false`). Vérifier `qualification.accepted: true` et examiner `validation`. À la remise de la baseline, indiquer la révision de l’outillage et des références PR-004 utilisées.

Avec **Declare Prompt inputs** activé et zéro attribut, l’inspection doit donner `inputParameters: []`. Si le marqueur est absent ou désactivé, la clé est omise et Knowhere n’impose aucun contrat d’entrée. Le corps du Prompt est facultatif. Pour la consommation du contrat, voir le [Manuel IA](../ai-manual/fr/mdj-encoding.md#contrat-dentrée-du-prompt-pr-004).

### 3.9.7 Bibliothèques de prompts comme source d’inspiration

Une bibliothèque externe de prompts peut aider à identifier des instructions réutilisables susceptibles de devenir des `«Prompt»` architecturaux.

Par exemple :

`https://prompts.chat/`

Ce type de catalogue peut servir de source d’inspiration ou de point de départ.

La présence d’un prompt dans une bibliothèque ne signifie toutefois pas qu’il doit être ajouté au modèle Knowhere.

Appliquer d’abord les critères d’identité architecturale, de réutilisation, de versionnement, de gouvernance et d’impact comportemental.

---

## 3.10 Identifier les Templates de livrables

Un `«Template»` Knowhere est un **`UMLArtifact`** qui définit la forme d’un livrable produit par une Action. Il ne prescrit pas l’enchaînement des opérations (rôle de l’Activity) et n’est pas un `«Prompt»` comportemental.

Créer un Template uniquement lorsqu’un **résultat réellement utile** doit être standardisé ou relu. Il n’est pas nécessaire qu’une Action, ni même qu’une subactivity, possède un Template.

Dans StarUML, créer un `«Template»` avec les mécanismes Knowhere disponibles, de préférence via la Toolbox Knowhere dans un diagramme compatible, puis renseigner sa propriété UML **Documentation**. La Toolbox Knowhere n’est pas nécessairement disponible dans un Activity Diagram : créer le Template depuis un diagramme compatible ou utiliser une commande dédiée si la version de l’extension en propose une. Sur un projet ancien, vérifier que son profil Knowhere contient bien le stéréotype avant de convertir un Artifact UML ordinaire.

La Documentation doit comporter les deux sections aux titres exacts suivants :

```markdown
## Template

# Rapport — {{itemId}}

Résultat : {{result}}

## Placeholders

| Placeholder | Description | Obligatoire |
|---|---|---|
| itemId | Identifiant de l’élément concerné | Oui |
| result | Résultat observé, sans invention | Oui |
```

Les titres `## Template` et `## Placeholders` doivent être reproduits **exactement**. Décrire pour chaque placeholder sa signification, s’il est obligatoire ou facultatif, et les contraintes réellement nécessaires. Le validateur contrôle la présence et l’ordre des sections ; **il ne valide pas automatiquement les valeurs des placeholders**.

Pour associer le livrable à son producteur, utiliser la propriété Knowhere `Action.outputTemplate`, facultative (`0..1`), qui référence directement l’Artifact `«Template»`. Dans StarUML : sélectionner l’Action, ouvrir **Edit Knowhere Properties...**, puis choisir le Template dans `outputTemplate` ; une commande `Set Output Template...` peut également être utilisée. Le lien est une **référence réelle dans le `.mdj`**, pas un simple nom dans une note.

Un `outputTemplate` décrit **la forme de sortie attendue**, mais ne définit pas automatiquement le transport d’un résultat entre Activities ni la valeur utilisée par une garde. Lorsque la suite du workflow dépend d’un statut (`READY`, `REWORK`, etc.), rendre également **ce résultat et son exploitation explicites** dans le contrat comportemental. Ne pas créer de `inputTemplate` par symétrie.

---

# 4. Relier les éléments statiques

Utiliser les relations Knowhere/UML approuvées.

## 4.1 `«uses»`

Exprime une dépendance fonctionnelle stable.

Exemples :

```text
SupportAgent «uses» ReasoningModel
SupportAgent «uses» ConversationMemory
SupportAgent «uses» ProductDocs
ProductDocs «uses» SupportStore
```

## 4.2 Requires Tool

Lorsqu’un composant dépend structurellement d’un Tool :

```text
SupportAgent → CRMLookup
```

via la sémantique UML Required Interface approuvée.

Préférer ce mécanisme à `«uses»` vers un Tool.

Un appel observé dans un seul scénario ou workflow ne suffit pas, à lui seul, à prouver qu’une dépendance structurelle stable doit être créée.

## 4.3 Provides Tool

Lorsqu’un composant fournit un Tool :

```text
CRMGateway → CRMLookup
```

via UML Interface Realization.

## 4.4 `«enforces»`

Lorsqu’un mécanisme actif applique une Policy :

```text
PIIFilter «enforces» NoExternalPII
```

## 4.5 Matrice des relations statiques Knowhere

Cette matrice indique les **relations structurelles prévues par Knowhere** entre les principaux concepts du modèle statique. Le `«Template»` n'y figure pas : son lien `Action.outputTemplate` est une propriété comportementale d'Action et non une relation structurelle de cette matrice.

Elle ne décrit pas toutes les relations UML techniquement possibles.\
Une case vide signifie qu'aucune relation structurelle Knowhere n'est prévue pour ce couple : il ne faut pas inventer une relation générique pour exprimer une interaction qui appartient en réalité au comportement.

### Légende

- `U` = `«uses»`
- `R` = **Requires Tool**
- `P` = **Provides Tool**
- `E` = `«enforces»`
- `—` = aucune relation structurelle Knowhere cataloguée

### Matrice

| Source ↓ / Cible → | Agent | Model | Tool  | Memory | KnowledgeBase | DataStore | ExternalSystem | MCPServer | Guardrail | Router | Orchestrator | Prompt | Policy |
| ------------------ | -----:| -----:| -----:| ------:| -------------:| ---------:| --------------:| ---------:| ---------:| ------:| ------------:| ------:| ------:|
| **Agent**          | U*    | U     | **R** | U      | U             | —         | —              | —         | —         | —      | —            | U      | —      |
| **Model**          | —     | —     | —     | —      | —             | —         | —              | —         | —         | —      | —            | —      | —      |
| **Tool**           | —     | —     | —     | —      | —             | —         | —              | —         | —         | —      | —            | —      | —      |
| **Memory**         | —     | —     | —     | —      | —             | U         | —              | —         | —         | —      | —            | —      | —      |
| **KnowledgeBase**  | —     | —     | —     | —      | —             | U         | —              | —         | —         | —      | —            | —      | —      |
| **DataStore**      | —     | —     | —     | —      | —             | —         | —              | —         | —         | —      | —            | —      | —      |
| **ExternalSystem** | —     | —     | **P** | —      | —             | —         | —              | —         | —         | —      | —            | —      | —      |
| **MCPServer**      | —     | —     | **P** | —      | —             | —         | —              | —         | —         | —      | —            | —      | —      |
| **Guardrail**      | —     | U     | **R** | —      | —             | —         | —              | —         | —         | —      | —            | —      | **E**  |
| **Router**         | U     | U     | —     | —      | —             | —         | —              | —         | —         | —      | —            | —      | —      |
| **Orchestrator**   | U     | —     | **R** | —      | —             | —         | —              | —         | —         | —      | —            | —      | —      |
| **Prompt**         | —     | —     | —     | —      | —             | —         | —              | —         | —         | —      | —            | —      | —      |
| **Policy**         | —     | —     | —     | —      | —             | —         | —              | —         | —         | —      | —            | —      | —      |

### Interprétation des relations

#### `«uses»`

Exprime une **dépendance fonctionnelle stable** entre deux éléments.

Cas typiques :

```text
Agent «uses» Model
Agent «uses» Memory
Agent «uses» KnowledgeBase
Agent «uses» Prompt

Memory «uses» DataStore
KnowledgeBase «uses» DataStore

Guardrail «uses» Model

Router «uses» Agent
Router «uses» Model

Orchestrator «uses» Agent
```

#### Agent → Agent

`Agent «uses» Agent` est possible uniquement lorsqu'il existe une **dépendance architecturale stable**.

Ne pas créer cette relation uniquement parce qu'un Agent appelle un autre Agent dans un scénario donné.

Dans ce cas, l'interaction doit être représentée dans les vues comportementales :

- Sequence Diagram ;
- Activity Diagram ;
- messages ;
- Control Flows ;
- Object Flows.

#### Requires Tool

Lorsqu'un composant consomme un Tool, utiliser **Requires Tool**.

```text
Agent → Tool
Guardrail → Tool
Orchestrator → Tool
```

`Requires Tool` signifie :

> la capacité est structurellement disponible pour le composant.

Cela ne signifie pas que toutes les opérations du Tool seront nécessairement utilisées.

Les opérations réellement utilisées dans un contexte donné sont précisées dans les workflows / Activities.

#### Provides Tool

Lorsqu'un système ou composant fournit une capacité Tool, utiliser **Provides Tool**.

```text
ExternalSystem → Tool
MCPServer → Tool
```

Exemples :

```text
ProjectTracker Provides Tool GestionProjet
DocumentationPortal Provides Tool DocumentationProjet
Git / GitHub Provides Tool GestionCodeSource
```

#### `«enforces»`

Utiliser uniquement lorsqu'un mécanisme actif est responsable de faire respecter une Policy.

```text
Guardrail «enforces» Policy
```

Une Policy peut exister sans Guardrail.

### Policy : portée

La portée d'une Policy n'est pas exprimée par une relation graphique dédiée.

Elle utilise :

```text
Policy.constrainedElements
```

Une Policy peut donc contraindre tout élément pertinent du modèle.

Si `constrainedElements` est vide, la portée peut être déterminée par son owner lorsque cela est sémantiquement pertinent.

### Relations UML complémentaires

Certaines relations utiles ne font pas partie de la matrice des relations structurelles Knowhere ci-dessus.

#### Deployment

Utiliser UML Deployment pour exprimer qu'un élément est déployé sur un Runtime.

```text
Component / Artifact → Runtime
```

#### Environment

Un Environment regroupe ses Runtimes par **ownership / containment UML**.

```text
Environment
└── Runtime
```

Il ne faut pas inventer une relation `contains`.

#### Component Realization

UML Component Realization peut être utilisée lorsqu'une implémentation réalise réellement un composant logique.

À utiliser uniquement lorsque cette sémantique est exacte.

### Relations à ne pas inventer

Knowhere n'introduit pas de relations génériques telles que :

```text
connects-to
communicatesWith
routesTo
orchestrates
contains
runsOn
hasModel
hasTool
hasMemory
```

Lorsqu'une relation structurelle adaptée n'existe pas, vérifier si l'information appartient plutôt :

- à une vue comportementale ;
- au Deployment ;
- à l'ownership UML ;
- au scope d'une Policy ;
- ou si elle doit simplement rester non spécifiée.

### Règle pratique

Avant de créer une relation statique, poser la question :

> Est-ce une dépendance architecturale stable, ou seulement une interaction qui se produit dans un scénario ?

Si la réponse est **interaction/scénario**, ne pas la mettre dans le diagramme statique.

### Exemples rapides

```text
Agent → Model            = «uses»          ✅
Agent → Tool             = Requires Tool   ✅
Agent → Memory           = «uses»          ✅
Agent → KnowledgeBase    = «uses»          ✅
Agent → Prompt           = «uses»          ✅

Memory → DataStore       = «uses»          ✅
KnowledgeBase → DataStore= «uses»          ✅

Memory → Tool                              ❌
Tool → Memory                              ❌

ExternalSystem → Tool    = Provides Tool   ✅
MCPServer → Tool         = Provides Tool   ✅

Guardrail → Policy       = «enforces»      ✅
Guardrail → Tool         = Requires Tool   ✅
Guardrail → Model        = «uses»          ✅
```

---

# 5. Quality Gate 1 — le statique est-il suffisant ?

Avant de passer au comportement, vérifier :

- les principaux Humans sont présents ;
- chaque Agent possède une mission ;
- les capacités externes sont représentées comme Tools ;
- les fournisseurs de Tools sont identifiés lorsqu’ils sont imposés ;
- les sources de connaissance et de mémoire utiles sont présentes ;
- les systèmes externes pertinents sont présents ;
- les contraintes importantes sont exprimées ;
- la portée des Policies est comprise et explicitée lorsque nécessaire ;
- les relations structurelles correspondent à de vraies dépendances stables.

Puis exécuter :

```text
Tools > Knowhere > Validate Knowhere Model
```

Résoudre les ERROR.

Examiner chaque WARN.

Un WARN peut être accepté s’il correspond à une décision volontaire et comprise.

Vérifier également la **Validation UML native de StarUML** : une validation Knowhere sans erreur ne garantit pas l’absence de problèmes UML natifs (par exemple des noms définis deux fois dans le même espace de noms). Les deux contrôles sont complémentaires.

---

# 6. Étape 2 — Décrire les interactions importantes

## Question à laquelle cette étape répond

> **Qui échange avec qui, et dans quel ordre, pour un scénario donné ?**

Créer un **Sequence Diagram** pour les scénarios d’interaction importants.

Exemples :

- requête utilisateur ;
- appel d’un Tool ;
- interaction Agent ↔ Model ;
- appel vers un système externe ;
- réponse finale.

---

## 6.1 Créer le Sequence Diagram au bon niveau

Dans le Model Explorer :

1. sélectionner le **Package** qui contient l’architecture ;
2. créer :

```text
Model > Add Diagram > Sequence Diagram
```

Ne pas créer le Sequence Diagram directement sous un Agent ou un autre élément Knowhere.

StarUML peut alors ajouter des rôles comme attributs structurels de cet élément, ce qui modifie l’architecture et déclenche les validations `IN-V001` / `IN-V002`.

---

## 6.2 Réutiliser les identités statiques

Ne pas recréer un `SupportAgent`, un `Customer` ou un `CRMLookup`.

Glisser les éléments existants depuis le **Model Explorer** sur le Sequence Diagram afin que les Lifelines soient typées par les éléments architecturaux existants.

Exemple :

```text
Customer → SupportAgent : askQuestion
SupportAgent → CRMLookup : getCustomer
SupportAgent → ReasoningModel : reason
SupportAgent → Customer : answer
```

Pour un appel d’opération de Tool, renseigner la `signature` du Message avec l’opération UML correspondante.

Pour une réponse, utiliser le `messageSort` UML approprié, par exemple `reply`.

---

## 6.3 Garder les messages comportementaux

Un Message dans un Sequence Diagram :

- décrit une interaction dans un scénario ;
- ne crée pas automatiquement une relation structurelle.

Ne pas ajouter `«uses»` ou Requires Tool uniquement parce qu’un Message existe dans un scénario.

Créer une relation structurelle séparément uniquement si la dépendance est réellement stable.

---

## 6.4 Limite actuelle de l’alpha

Les Combined Fragments (`alt`, `opt`, `loop`, `par`) ne sont **pas couverts par la sémantique déterministe Knowhere `0.1.0-alpha`**.

Garder les Sequence Diagrams linéaires.

Pour les décisions, boucles et parallélismes architecturaux importants, utiliser une **Activity**.

---

# 7. Étape 3 — Décrire le workflow

## Question à laquelle cette étape répond

> **Comment le travail s’exécute-t-il ?**

Créer une **Activity** lorsque le comportement comporte :

- plusieurs étapes ;
- décisions ;
- gardes ;
- boucles ;
- branches parallèles ;
- responsabilité par acteur/composant ;
- approbation humaine ;
- appels de Tools.

La conception des Activities se fait **top-down** :

1. Décrire d’abord le **workflow général** (mission, cycle ou processus métier) avec les grandes étapes, responsabilités et gates.
2. Identifier les Actions dont le fonctionnement mérite une Activity dédiée.
3. Concevoir chaque subactivity séparément, puis la relier à son Action parente.
4. Raffiner progressivement ; si une Activity révèle une dépendance architecturale manquante, revenir au statique avant de continuer.

Ne pas commencer par un workflow de tâche détaillé si le cycle général n’est pas stabilisé. Une Activity maîtresse doit rester lisible et éviter de répéter les détails de ses sous-Activities.

---

## 7.1 Construire le flux

Exemple :

```text
Initial
  ↓
Validate request
  ↓
Enough information?
  ├─ [no] → Ask customer ─┐
  └─ [yes] ───────────────┤
                          ↓
                     Analyse request
                          ↓
                     Lookup CRM
                          ↓
                Human approval required?
                   ├─ [no] ──────────────────────────────┐
                   └─ [yes] → Request human approval    │
                                   ↓                    │
                             Approval result?            │
                              ├─ [approved] ─────────────┤
                              └─ [rejected] → End        │
                                                        ↓
                                                     Execute
                                                        ↓
                                                       Final
```

Utiliser les éléments UML natifs :

- Initial Node ;
- Action ;
- Decision / Merge ;
- Control Flow ;
- guard ;
- Fork / Join ;
- Final Node.

Une approbation humaine doit permettre explicitement au comportement de représenter au minimum les issues **approved** et **rejected** lorsqu’elles sont pertinentes.

**Guards :** pour chaque ControlFlow sortant d’un `DecisionNode`, renseigner sa véritable propriété UML `guard` (par exemple `approved` ou `else`). La condition ne doit pas être uniquement écrite dans le **nom** de la flèche. Les crochets `[condition]` affichés par StarUML représentent cette garde lorsqu’ils proviennent du champ `guard`.

---

## 7.2 Affecter les responsabilités

Utiliser les Activity Partitions / swimlanes.

Relier chaque partition à l’élément responsable avec :

```text
Tools > Knowhere > Set Partition Element...
```

Exemple :

```text
Partition "SupportAgent"
represents → «Agent» SupportAgent

Partition "Approver"
represents → «Human» Approver
```

Le nom visuel du couloir n’est pas la sémantique. La référence explicite l’est.

### Important : placer réellement les nœuds dans les couloirs

Tracer un swimlane par-dessus des Actions existantes **ne suffit pas** à leur attribuer cette responsabilité.

Il faut déplacer chaque nœud dans le couloir, soit :

- sur le diagramme ;
- soit via le Model Explorer.

Vérifier ensuite que les nœuds appartiennent réellement à la partition.

Une Action hors d’une partition représentée laisse l’exécutant libre.

---

## 7.3 Modéliser un appel de Tool

Lorsqu’une Action appelle une opération de Tool, utiliser l’appel UML correspondant.

Exemple :

```text
Lookup CRM
kind = callOperation
target = CRMLookup::getCustomer
```

Cela exprime le comportement sans créer une nouvelle identité ni, à lui seul, une nouvelle relation structurelle Knowhere.

---

## 7.4 Extraire une subactivity

Créer une subactivity si une Action nécessite son propre workflow : plusieurs responsabilités, décisions, boucles de correction ou vérifications significatives. **Ne pas en créer uniquement parce qu’une Action existe.** Une Action simple peut rester une Action simple ; un Template peut compléter une subactivity sans la remplacer.

Procédure StarUML retenue :

1. Créer une **nouvelle Activity UML**, dans le Package approprié, et son propre **Activity Diagram**.
2. Concevoir son workflow, ses partitions et ses sorties attendues.
3. Revenir à l’Activity parente et **conserver ou créer une Action normale** dans la partition responsable.
4. Sur cette Action, renseigner la propriété **`subactivity`** en sélectionnant l’Activity existante (référence du modèle, pas simple texte).
5. Vérifier le lien après sauvegarde et avec `Validate Knowhere Model`.

Exemple : `RealiserMissionDeveloppement` → Action « Préparer le milestone » avec `subactivity = PreparerMilestone`.

L’Activity appelée peut partager une sortie de contrôle unique tout en produisant des résultats distincts. Si l’Activity maîtresse doit choisir un chemin selon ce résultat, documenter au minimum **le statut, le livrable associé et la garde qui exploite ce statut**. Un `ActivityFinal` seul ne formalise pas un retour de données. Les paramètres d’Activity/ObjectFlows sont possibles quand leur sémantique doit être imposée ; ne pas les ajouter systématiquement.

## 7.5 Convergences et parallélisme : convention Knowhere

Knowhere est UML-first, mais applique ici une **convention de workflow différente de la sémantique d’exécution UML 2.5 classique** :

- **Plusieurs ControlFlows entrants dans une Action** : convergence **alternative** implicite. Un jeton entrant peut déclencher l’Action ; c’est notamment adapté aux boucles de reprise/rework. Un `MergeNode` explicite reste valide, sans être obligatoire.
- **Plusieurs ControlFlows sortants d’une Action** : les chemins partent en parallèle (fork implicite). Utiliser un `DecisionNode` lorsqu’il faut sélectionner une branche.
- **Synchronisation de branches parallèles** : utiliser un **`JoinNode` explicite** lorsqu’il faut attendre plusieurs résultats. Un simple regroupement sur une Action n’impose pas cette attente selon Knowhere.
- **`ForkNode` / `JoinNode`** : à réserver au parallélisme réel ; éviter les Join qui pourraient attendre des branches mutuellement exclusives.
- **`DecisionNode` / `MergeNode`** : continuer à employer ces nœuds lorsqu’ils portent un sens explicite ou facilitent la lecture ; ne pas confondre leurs rôles.

**Portée de l’exception :** cette convergence implicite ne concerne que les **flux de contrôle entrants dans une Action**, pas les autres nœuds ni les ObjectFlows. L’Implementation AI doit recevoir la version correspondante de l’AI User Manual : ne pas lui demander d’appliquer aveuglément la sémantique UML canonique à ce cas.

## 7.6 Sélectionner les appels de Tools explicites

Un `Requires Tool` dans le statique exprime une **capacité disponible et structurellement nécessaire** ; il ne décrit pas tous les appels. Dans les Activities, utiliser `kind = callOperation` et `target = Tool::operation` lorsque l’opération est imposée et que son contrat est pertinent.

Exemples : enregistrer un plan approuvé, mettre à jour un statut obligatoire, réaliser un commit Git à la clôture d’une tâche. En revanche, ne pas modéliser chaque lecture de fichier, commande terminal ou recherche opportuniste : l’Implementation AI peut choisir ces moyens, dans le respect des contraintes.

Une opération absente du Tool peut être découverte pendant le workflow : revenir au **modèle statique**, définir l’opération nécessaire et déterminer si une relation `Requires Tool` stable est justifiée, puis revenir à l’Activity. Ne pas inventer exhaustivement le catalogue d’opérations pendant la première passe statique.

## 7.7 Associer un Template à une Action

Lorsqu’une Action doit produire un livrable standardisé :

1. Créer ou réutiliser un Artifact `«Template»` (voir §3.10).
2. Renseigner `## Template` et `## Placeholders` dans sa Documentation.
3. Sélectionner l’Action et définir `outputTemplate` via **Edit Knowhere Properties...** (ou `Set Output Template...`).
4. Vérifier le lien dans le modèle et contrôler que le livrable ne duplique pas inutilement un document déjà produit à un autre niveau.

Une Action peut donc être une **Action simple + Template**, une **subactivity + Template**, une **subactivity sans Template**, ou une **Action simple sans Template**. Le Template spécifie **quoi remettre** ; l’Activity explique **comment travailler**. Les contraintes importantes sur le contenu d’un résultat ne doivent pas dépendre uniquement de la couleur ou du libellé d’une Action sur le diagramme.

## 7.8 Contrôler les Activities avant de passer à la suite

Lancer `Tools > Knowhere > Validate Knowhere Model`, puis relire en particulier :

- les références `represents` des partitions et l’appartenance réelle des Actions à ces partitions ;
- les guards des DecisionNodes et les liens des subactivities ;
- les cibles des `callOperation` et des `outputTemplate` ;
- les entrées/sorties incohérentes de Decision/Merge/Fork/Join ;
- les synchronisations suspectes et les éléments du modèle absents des vues graphiques.

**Piège StarUML :** supprimer la *vue* d’un ControlFlow ou d’un nœud ne le supprime pas nécessairement du **modèle**. Pour supprimer l’élément UML lui-même, utiliser **Delete from Model** après vérification de sa pertinence. Un élément invisible peut encore être lu par l’Implementation AI. Les diagnostics sur les synchronisations complexes sont parfois heuristiques et doivent être examinés, pas corrigés automatiquement.

---

# 8. Étape 4 — Ajouter les State Machines utiles

## Question à laquelle cette étape répond

> **Dans quels états un élément peut-il être, et qu’est-ce qui provoque ses transitions ?**

Les State Machines sont **optionnelles**.

Ne pas créer une State Machine pour tous les éléments.

En créer une lorsqu’un cycle de vie est réellement important.

### Créer la State Machine au bon niveau

Dans le Model Explorer :

1. sélectionner **l’élément dont on veut décrire le cycle de vie** ;
2. créer :

```text
Model > Add Diagram > Statechart Diagram
```

La State Machine appartient alors au bon sujet architectural.

Exemple :

```text
Initial
  ↓
Idle
  ├─ requestReceived → Processing
  └─ shutdown → Stopped

Processing
  ├─ [needsApproval] → WaitingForApproval
  ├─ [ready] → Responding
  └─ fatalError → Failed

WaitingForApproval
  ├─ approved → Responding
  └─ rejected → Rejected
```

Pour les transitions, utiliser la saisie UML/StarUML correspondante, notamment la syntaxe QuickEdit :

```text
trigger [guard] / effect
```

Pour les comportements d’état, utiliser les mécanismes UML natifs tels que :

```text
Model > Add > Entry Activity
```

et les équivalents `do` / `exit` lorsque nécessaires.

Les triggers, guards, effects et comportements `entry / do / exit` doivent être portés par le modèle UML, pas seulement écrits comme libellés décoratifs.

---

# 9. Étape 5 — Décrire le déploiement

## Question à laquelle cette étape répond

> **Où s’exécute chaque élément ?**

Créer un **Deployment Diagram** lorsque l’emplacement d’exécution est architecturalement pertinent.

---

## 9.1 Créer les Environments

Exemple :

```text
«Environment» Production
kind = production
```

Un Environment représente un contexte de déploiement.

Il n’est pas lui-même une cible d’exécution.

---

## 9.2 Créer les Runtimes

Exemple :

```text
«Runtime» AgentRuntime
requirements = "Private network access and outbound HTTPS"

«Runtime» IntegrationRuntime
```

Placer les Runtimes dans l’Environment correspondant.

---

## 9.3 Placer les éléments sur les Runtimes

Réutiliser les éléments architecturaux existants en les glissant depuis le **Model Explorer**.

Knowhere `0.1.0-alpha` utilise par défaut son mapping type-level approuvé :

```text
SupportAgent ── Deployment ──> AgentRuntime
PIIFilter    ── Deployment ──> AgentRuntime
CRMGateway   ── Deployment ──> IntegrationRuntime
```

Il s’agit d’un raccourci architectural Knowhere volontaire et documenté par rapport à la sémantique stricte UML 2.5.

Utiliser le niveau occurrence uniquement lorsqu’on veut réellement modéliser des instances.

---

# 10. Étape 6 — Réconcilier les vues

Cette étape est essentielle.

Les vues dynamiques peuvent révéler des omissions ou incohérences dans le modèle statique.

Exemple :

```text
Activity:
SupportAgent calls PaymentTool
```

mais aucun `PaymentTool` n’existe dans le modèle statique.

La bonne réaction n’est pas de créer un élément ad hoc uniquement dans l’Activity.

Il faut :

```text
1. revenir au modèle statique ;
2. créer «Tool» PaymentTool ;
3. définir son capability ;
4. identifier son fournisseur si nécessaire ;
5. déterminer si l’appel révèle réellement une dépendance structurelle stable ;
6. si oui, créer Requires Tool ;
7. revenir au workflow ;
8. relier l’Action à l’opération du Tool.
```

Le point 6 est **conditionnel**.

Un appel comportemental ne crée ni n’exige automatiquement une dépendance structurelle.

---

## 10.1 Boucle de conception

Le workflow réel est donc :

```text
Static baseline
      ↓
Interaction scenario
      ↓
Workflow
      ↓
State Machine if useful
      ↓
Deployment if relevant
      ↓
Reconcile
      │
      ├── missing element? ──────────┐
      ├── missing constraint? ───────┤
      ├── wrong responsibility? ─────┤
      └── stable dependency missing? ┤
                                     ↓
                                update static
                                     ↓
                                continue/review
```

Knowhere est un **modèle unique avec plusieurs vues**, pas cinq modèles indépendants.

---

# 11. Étape 7 — Validation finale

## 11.1 Validation Knowhere

Exécuter :

```text
Tools > Knowhere > Validate Knowhere Model
```

Critère minimal :

- aucun ERROR non résolu ;
- chaque WARN a été examiné et compris.

---

## 11.2 Vérifier les contraintes

Relire explicitement :

- Policies et leur portée ;
- UML Constraints ;
- choix de provider/model imposés ;
- exigences Runtime ;
- approbations humaines ;
- restrictions de données.

Une contrainte importante ne doit pas exister uniquement dans une note externe si elle doit piloter l’implémentation.

---

## 11.3 Vérifier la cohérence inter-vues

Répondre à ces questions :

- les Lifelines correspondent-elles à des éléments architecturaux existants ?
- le Sequence Diagram est-il porté au bon niveau, sans fuite structurelle ?
- les responsabilités d’Activity pointent-elles vers les bons éléments ?
- les nœuds appartiennent-ils réellement aux bonnes partitions ?
- les Actions appelant une subactivity référencent-elles l’Activity attendue ?
- les liens `outputTemplate` désignent-ils les bons `«Template»` ?
- les résultats qui pilotent les décisions parent/enfant sont-ils explicites ?
- les appels de Tool pointent-ils vers les bons contrats/opérations ?
- les State Machines appartiennent-elles au bon sujet ?
- les Deployments réutilisent-ils les mêmes identités ?
- les vues comportementales ont-elles révélé une dépendance structurelle réellement stable qui manque encore ?
- aucune identité n’a-t-elle été dupliquée uniquement pour dessiner une autre vue ?

---

## 11.4 Vérifier la version du langage

Dans un nouveau modèle, le profil Knowhere reçoit automatiquement la version du langage.

L’utilisateur n’a normalement rien à déclarer manuellement.

À la validation, vérifier notamment l’absence de :

```text
VR-V001
VR-V002
```

Pour un ancien modèle non versionné, utiliser la commande explicite :

```text
Declare Language Version...
```

uniquement lorsque cela est approprié.

L’implémentation alpha actuelle utilise :

```text
languageVersion = 0.1.0-alpha.2
```

Les modèles historiques `0.1.0-alpha` restent utilisables. Garder leur version tant qu’ils n’adoptent pas de contrat d’entrée PR-004. La déclaration d’une nouvelle version reste une action de l’auteur, sans migration automatique.

---

# 12. Handoff vers l’Implementation AI

Après la validation et la revue de cohérence du modèle, remettre les éléments suivants au responsable du projet et à l’Implementation AI.

- la baseline `.mdj` validée, sa version Knowhere et son empreinte SHA-256 ;
- les résultats de validation, dont la disposition des avertissements ;
- les spécifications et le [Manuel IA](../ai-manual/fr/README.md) compatibles avec cette version ;
- les objectifs et exigences projet, les arbitrages approuvés et l’autorité compétente pour les décisions restantes ;
- les restrictions et accès de la mission, la destination envisagée et les éventuelles contraintes du Target Runtime ;
- la sortie de `mdj-inspect` si elle aide à relire les éléments et références de la baseline.

La sémantique du langage reste définie dans les [spécifications](../specs/). Le passage du modèle à la version candidate suit la [procédure d’implémentation](knowhere-implementation-workflow.md) et le [contrat d’implémentation v1](implementation-contract-v1.md). En phase A, analyser la baseline en lecture seule conformément à la procédure. Engager la Phase B uniquement après approbation explicite du plan et du périmètre.

---

# 13. Modèle minimal acceptable

Un modèle Knowhere utile n’a pas besoin d’utiliser tout le langage.

Un premier système peut parfaitement se limiter à :

```text
«Human» User

«Agent» Assistant
  mission = "Help the user complete the requested task."

«Model» ReasoningModel
  capabilities = text,reasoning

«Tool» Search
  capability = "Search approved information sources"

Assistant «uses» ReasoningModel
Assistant requires Search
```

La participation du `User` à l’`Assistant` est représentée dans une vue comportementale, par exemple :

```text
Sequence:
User → Assistant : request
Assistant → User : answer
```

Il n’existe pas de relation structurelle Knowhere générique `Human → Agent`.

Le modèle peut ensuite avoir :

- un Sequence Diagram pour le scénario principal ;
- une Activity si une logique de décision est nécessaire ;
- aucune State Machine si aucun lifecycle important n’existe ;
- aucun Deployment Diagram si l’emplacement d’exécution n’est pas encore une contrainte.

> **Modéliser seulement ce qui réduit réellement l’ambiguïté de l’architecture ou de l’implémentation.**

---

# 14. Quand le modèle est-il “assez bon” ?

Arrêter de détailler lorsque :

- la frontière du système est claire ;
- les responsabilités des Agents sont claires ;
- les capacités externes requises sont identifiées ;
- les contraintes importantes sont explicites ;
- les scénarios critiques sont compréhensibles ;
- les décisions et approbations critiques sont représentées ;
- les lifecycles importants sont représentés lorsqu’ils existent ;
- le placement runtime est défini lorsqu’il constitue une contrainte ;
- les ERROR de validation sont résolues ;
- une Implementation AI peut raisonnablement commencer sans inventer une décision architecturale importante.

Ne pas chercher la complétude pour elle-même.

---

# 15. Anti-patterns

## 15.1 Utiliser tous les concepts parce qu’ils existent

Mauvais :

> “Knowhere a Router, Orchestrator, Memory, Prompt et Guardrail, donc mon système doit en avoir.”

Correct :

> “J’ajoute seulement les concepts qui portent une information architecturale utile.”

## 15.2 Concevoir la technologie avant l’intention

Mauvais :

```text
temperature = 0.7
PostgreSQL
Redis
GPT-X
```

avant d’avoir défini mission, capability, constraints et comportement.

Correct :

```text
mission
capabilities
requirements
constraints
```

puis imposer une technologie uniquement lorsqu’elle est réellement contrainte.

## 15.3 Dupliquer un Agent dans plusieurs vues

Mauvais :

```text
SupportAgent-static
SupportAgent-sequence
SupportAgent-workflow
```

Correct :

```text
one «Agent» SupportAgent
     ↓
multiple UML views referencing the same identity
```

## 15.4 Transformer un scénario en dépendance structurelle

Un Message de Sequence ou une Action d’Activity ne crée pas automatiquement `«uses»` ou Requires Tool.

## 15.5 Utiliser un Router pour une simple décision

Une décision locale appartient à l’Activity.

## 15.6 Utiliser un Orchestrator pour représenter uniquement un workflow

Une séquence d’étapes est une Activity.

Créer un Orchestrator seulement lorsqu’un composant runtime distinct possède réellement cette responsabilité.

## 15.7 Créer une subactivity pour chaque Action

Une subactivity n’est utile que si le comportement interne mérite un workflow distinct. Ne pas multiplier les niveaux de détail sans bénéfice de lecture ou de contrôle.

## 15.8 Confondre Template et Prompt

Un Template structure un **livrable** ; un Prompt gouverne une **instruction**. Ne pas dupliquer la même information dans plusieurs Artefacts sans nécessité.

## 15.9 Supposer que le dessin est le modèle

Un nœud graphiquement absent peut toujours exister dans le `.mdj`. Les commentaires et couleurs du diagramme ne remplacent pas les références, les guards et les propriétés de Knowhere.

---

# 16. Checklist rapide — recette de cuisine

```text
[ ] 1. Définir l’intention, les Humans et la frontière
[ ] 2. Identifier les contraintes réelles

STATIC
[ ] 3. Créer Humans, Agents (missions) et Models utiles
[ ] 4. Définir les Tools/capabilities, sans inventorier toutes les opérations
[ ] 5. Définir Memory, KnowledgeBases, DataStores si justifiés
[ ] 6. Définir ExternalSystems, Policies, Guardrails et leurs portées
[ ] 7. Ajouter Prompts / Templates utiles ; Router / Orchestrator uniquement si justifiés
[ ] 8. Poser uniquement les relations structurelles stables
[ ] 9. Valider le socle statique

DYNAMIC — INTERACTIONS
[ ] 10. Créer les Sequence Diagrams depuis le Package
[ ] 11. Réutiliser les identités existantes dans les Lifelines
[ ] 12. Modéliser les interactions importantes, sans créer de relation statique par réflexe

DYNAMIC — WORKFLOWS
[ ] 13. Décrire l’Activity maîtresse top-down
[ ] 14. Relier chaque partition au responsable avec Set Partition Element...
[ ] 15. Placer réellement les nœuds dans leurs partitions
[ ] 16. Créer les subactivities nécessaires et renseigner Action.subactivity
[ ] 17. Donner de vrais guards aux sorties des DecisionNodes
[ ] 18. Respecter la convention Knowhere de convergence et les Join explicites
[ ] 19. Définir les appels Tool obligatoires (callOperation + target)
[ ] 20. Définir les Templates utiles (## Template / ## Placeholders) et Action.outputTemplate
[ ] 21. Expliciter les résultats des subactivities qui pilotent les décisions parentes
[ ] 22. Examiner les éléments invisibles, références invalides et synchronisations suspectes

LIFECYCLE ET DEPLOYMENT — SI UTILES
[ ] 23. Décrire les State Machines seulement si le cycle de vie compte
[ ] 24. Décrire Environments / Runtimes et Deployments seulement si le placement compte

RECONCILIATION ET FINAL
[ ] 25. Revenir au statique pour les concepts ou dépendances stables découverts
[ ] 26. Vérifier les identités et responsabilités entre toutes les vues
[ ] 27. Lancer Validate Knowhere Model et la Validation UML native
[ ] 28. Corriger les ERROR ; examiner et justifier chaque WARN
[ ] 29. Vérifier Policies, Constraints, approbations et version du langage
[ ] 30. Sauvegarder le .mdj validé
[ ] 31. Fournir .mdj + AI User Manual de la bonne version à l’Implementation AI
```

---

# 17. Principe final

Knowhere n’est pas une checklist de concepts à remplir.

C’est une manière structurée de réduire progressivement l’ambiguïté :

```text
What exists?
      ↓
What happens?
      ↓
Who is responsible?
      ↓
What is constrained?
      ↓
Where does it run?
      ↓
Can another human or an AI implement it without inventing architecture?
```

Si la réponse à la dernière question est **oui**, le modèle est suffisamment mûr pour passer à l’implémentation.
