# Knowhere — Composant Agent

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.2  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3  
**Identifiant du concept :** `agent`  
**Objet :** Définir le concept Knowhere `Agent` et établir le modèle de spécification qui servira de référence pour les autres composants.

---

## 1. Objectif

Le présent document définit le premier composant concret du langage Knowhere : **Agent**.


Elle applique les principes déjà approuvés :

- UML comme métamodèle de base ;
- profil et stéréotypes comme mécanisme principal ;
- réutilisation des diagrammes UML ;
- modèle unique et vues multiples ;
- type avant instance ;
- KISS ;
- intention avant implémentation ;
- distinction entre contrainte et préférence ;
- liberté d'implémentation par omission ;
- indépendance vis-à-vis d'un fournisseur ou d'un framework particulier.

---

## 2. Définition normative

Un **Agent** est un composant logiciel piloté par une capacité d'intelligence artificielle, conçu pour poursuivre un objectif ou remplir une mission, et capable d'adapter au moins une partie de son comportement ou de ses décisions au contexte reçu.

Un Agent peut notamment :

- analyser une demande ou une situation ;
- produire une réponse ;
- sélectionner une action ;
- choisir parmi plusieurs actions possibles ;
- utiliser un ou plusieurs outils ;
- exploiter une mémoire ou une base de connaissance ;
- interagir avec d'autres Agents ;
- demander une validation humaine ;
- déléguer une tâche ;
- participer à un workflow.

Cette liste décrit des possibilités et non des obligations.

Un Agent n'a pas besoin d'utiliser un Tool, une Memory ou un autre Agent pour être un Agent.

---

## 3. Critère distinctif

Knowhere ne doit pas qualifier d'`Agent` tout composant qui effectue simplement un appel à un modèle d'IA.

Pour être considéré comme un Agent, un composant doit satisfaire les trois caractéristiques suivantes :

1. il poursuit un **objectif ou une mission identifiable** ;
2. son fonctionnement utilise une **capacité d'intelligence artificielle** ;
3. il dispose d'une **latitude comportementale ou décisionnelle** dans les limites de sa mission.

La latitude décisionnelle peut être faible.

Un Agent n'a donc pas besoin d'être totalement autonome.

Exemple :

```text
Composant A
→ reçoit un texte
→ exécute systématiquement un prompt fixe
→ retourne la réponse
```

Ce composant utilise de l'IA, mais n'est pas nécessairement un Agent si aucune décision ou adaptation comportementale ne lui est confiée.

À l'inverse :

```text
Agent A
→ reçoit une demande
→ évalue le contexte
→ décide s'il doit répondre, rechercher une information ou demander une clarification
→ exécute l'action choisie
```

correspond clairement au concept d'Agent.

---

## 4. Ce qu'un Agent n'est pas

Un Agent ne doit pas être confondu avec :

### 4.1 Un Model

Le Model fournit une capacité d'inférence ou de génération.

L'Agent utilise cette capacité pour remplir une mission.

Le modèle choisi peut éventuellement changer sans modifier l'identité fonctionnelle de l'Agent.

### 4.2 Un Tool

Un Tool expose une capacité utilisable.

L'Agent peut décider d'utiliser cette capacité.

Un Tool n'est pas un Agent uniquement parce qu'il contient du code ou appelle une API.

### 4.3 Un workflow

Un workflow décrit un enchaînement d'activités ou de décisions.

Un Agent peut participer à un workflow ou en piloter une partie.

### 4.4 Un simple service logiciel

Un service déterministe peut être un composant important de l'architecture sans être un Agent.

Knowhere ne doit pas utiliser le stéréotype `Agent` comme synonyme générique de « composant logiciel utilisant de l'IA ».

---

## 5. Mapping UML

### 5.1 Métaclasse principale

Le concept `Agent` est représenté par :

```text
UML::Component + «Agent»
```

avec :

```text
id          : agent
stereotype  : Agent
metaclass   : Component
```

### 5.2 Justification

`Component` est préféré à `Class` car l'Agent est principalement considéré comme une **unité logicielle architecturale**.

Ce choix permet notamment de raisonner sur :

- ses dépendances ;
- ses interfaces ;
- son intégration dans une architecture ;
- son déploiement ;
- sa réutilisation comme classifier dans d'autres vues UML.

L'utilisation de `Component` ne signifie pas que l'Agent doit obligatoirement être déployé comme un processus ou un service séparé.

Le déploiement physique reste une autre vue du modèle.

### 5.3 Statut de la décision

> `Agent` étend `UML::Component`.

Cette décision est approuvée (`AG-001`).

---

## 6. Représentation dans StarUML

L'utilisateur doit pouvoir sélectionner directement :

```text
Agent
```

dans la Toolbox Knowhere.

L'extension StarUML doit alors créer le bon élément UML et appliquer automatiquement le stéréotype `«Agent»`.

L'utilisateur ne doit pas avoir à :

1. créer manuellement un `Component` ;
2. rechercher le profil ;
3. appliquer manuellement le stéréotype.

La rigueur UML appartient au langage et à l'outil, pas à la charge cognitive de l'utilisateur.

---

## 7. Propriétés de l'Agent

Le nombre de propriétés propres à `Agent` doit rester minimal.

### 7.1 `mission`

**Identifiant :**

```text
mission
```

**Type :**

```text
string
```

**Statut :**

```text
obligatoire
```

**Définition :**

Décrit en langage naturel la mission principale de l'Agent.

Exemples :

```text
Analyser les demandes du client et déterminer le service capable de les traiter.
```

```text
Rechercher les informations nécessaires à la rédaction d'une réponse documentée.
```

```text
Contrôler la conformité d'un livrable par rapport au cahier des charges.
```

`mission` doit exprimer **pourquoi l'Agent existe**, et non comment il est techniquement implémenté.

Un Agent sans mission identifiable est insuffisamment spécifié pour permettre une implémentation fiable.

### 7.2 `behavior`

**Identifiant :**

```text
behavior
```

**Type :**

```text
string
```

**Statut :**

```text
optionnel
```

**Définition :**

Décrit en langage naturel les qualités ou intentions comportementales attendues de l'Agent lorsqu'elles sont pertinentes.

Exemples :

```text
L'Agent doit privilégier des propositions créatives.
```

```text
L'Agent doit privilégier la précision et éviter toute extrapolation non justifiée.
```

```text
L'Agent doit répondre de manière concise sauf lorsqu'une justification détaillée est nécessaire.
```

```text
En cas d'incertitude importante, l'Agent doit demander une clarification plutôt que deviner.
```

Cette propriété est volontairement exprimée en langage naturel.

L'IA d'implémentation est un consommateur natif de ce type d'information.

Conformément au principe KISS, Knowhere ne doit pas créer immédiatement une propriété structurée distincte pour chaque qualité comportementale possible.

Si certaines qualités deviennent suffisamment fréquentes, stables et non ambiguës, elles pourront être normalisées sous forme de propriétés structurées.

### 7.3 `creativity`

La créativité constitue le premier comportement normalisé de l'Agent.

**Identifiant :**

```text
creativity
```

**Type :**

```text
enum
```

**Valeurs autorisées :**

```text
low
medium
high
```

**Statut :**

```text
optionnel
```

**Valeur par défaut :**

```text
aucune
```

L'absence de `creativity` signifie qu'aucune exigence particulière de créativité n'est imposée à l'implémentation.

Les valeurs expriment une intention, pas une configuration technique.

#### `low`

L'Agent doit privilégier :

- la prévisibilité ;
- la cohérence ;
- les solutions éprouvées ;
- une variation limitée lorsque plusieurs réponses sont possibles.

`low` ne signifie pas nécessairement « déterministe » et ne correspond pas automatiquement à une valeur particulière de température.

#### `medium`

L'Agent doit rechercher un équilibre entre :

- originalité ;
- diversité ;
- prévisibilité ;
- robustesse.

#### `high`

L'Agent doit privilégier :

- l'exploration de plusieurs possibilités ;
- l'originalité ;
- la diversité des propositions ;
- la recherche d'alternatives non évidentes ;

tout en respectant les contraintes du modèle.

### 7.4 Guide d'implémentation de `creativity`

La propriété `creativity` donne une intention à l'IA d'implémentation.

L'IA d'implémentation PEUT notamment agir sur :

- le system prompt ou les instructions de l'Agent ;
- le choix du Model ;
- les paramètres d'inférence disponibles ;
- les stratégies d'échantillonnage ou de décodage ;
- la génération de plusieurs candidats ;
- la sélection ou le classement de candidats ;
- un mécanisme de critique ou de révision ;
- une combinaison de ces mécanismes.

Aucune correspondance numérique universelle ne doit être supposée.

Par exemple :

```text
creativity = high
```

ne signifie PAS automatiquement :

```text
temperature = 0.9
```

Le bon mécanisme dépend :

- du Model ;
- du fournisseur ;
- du framework ;
- des capacités disponibles au moment de l'implémentation ;
- des autres contraintes du système.

L'IA d'implémentation doit choisir une stratégie cohérente avec la valeur demandée et doit pouvoir expliquer ce choix si cela est nécessaire à la traçabilité de l'implémentation.

Ce principe doit guider les futures propriétés sémantiques Knowhere : lorsqu'une propriété exprime une intention plutôt qu'un mécanisme, sa spécification devrait fournir des **stratégies d'implémentation possibles** sans imposer arbitrairement une technologie particulière.

### 7.5 Pas de propriété `temperature`

`temperature` ne fait pas partie des propriétés génériques de `Agent`.

Les paramètres tels que :

- `temperature` ;
- `top_p` ;
- `top_k` ;
- `reasoning_effort` ;
- `max_tokens` ;

sont normalement des mécanismes d'implémentation.

Exemple :

```text
behavior = "L'Agent doit privilégier des propositions créatives."
```

peut être implémenté au moyen :

- du system prompt ;
- du choix du Model ;
- de paramètres d'inférence ;
- d'un mécanisme de sélection ou de critique ;
- d'une combinaison de plusieurs moyens.

Knowhere spécifie ici l'intention.

L'IA d'implémentation choisit le mécanisme.

### 7.6 Pas de propriété générique `provider`

`provider` ne fait pas partie des propriétés génériques de `Agent`.

Le fournisseur est lié à la capacité ou au Model utilisé, et non à l'identité fonctionnelle de l'Agent.

Si l'architecte impose explicitement un fournisseur, cette exigence doit être modélisée comme une contrainte ou via le futur concept auquel le fournisseur appartient sémantiquement.

### 7.7 Pas de propriété générique `model`

`model` ne fait pas partie des propriétés génériques de `Agent`.

Le Model doit être traité comme un concept architectural séparé si sa représentation apporte une valeur au modèle.

L'Agent sera alors relié à ce Model.

Cela permet notamment :

- à plusieurs Agents d'utiliser le même Model ;
- à un Agent d'utiliser plusieurs Models ;
- de changer le Model sans redéfinir l'Agent ;
- de représenter les contraintes du Model à l'endroit approprié.

Le concept `Model` est spécifié dans `specs/20-composants/model.md`.

---

## 8. Contraintes propres à un projet

Un projet peut imposer des exigences techniques spécifiques à un Agent.

Exemples :

```text
Le système DOIT utiliser un Model OpenAI.
```

```text
L'Agent DOIT fonctionner sans accès Internet.
```

```text
Toutes les décisions engageant une dépense supérieure à 1 000 EUR DOIVENT être validées par un humain.
```

Ces exigences ne doivent pas provoquer l'ajout automatique de nouvelles propriétés génériques au stéréotype `Agent`.

Lorsque l'exigence est propre au projet, elle doit être représentée comme une contrainte du modèle en utilisant le mécanisme UML/Knowhere approprié.

Le mécanisme de représentation des contraintes est défini dans `specs/65-contraintes/constraints.md` et `specs/35-regles/policy.md`.

---

## 9. Contraintes et préférences comportementales

Le contenu de `behavior` exprime principalement une **intention ou préférence comportementale**.

Une exigence normative qui ne peut pas être transgressée doit être exprimée comme une contrainte.

Exemple :

```text
behavior:
"L'Agent doit privilégier des réponses créatives."
```

n'a pas la même force que :

```text
constraint:
"L'Agent NE DOIT PAS transmettre de données personnelles à un service externe."
```

L'IA d'implémentation :

- DOIT respecter les contraintes ;
- DEVRAIT satisfaire les intentions comportementales ;
- PEUT choisir la manière technique d'y parvenir.

---

## 10. Liberté par omission

Lorsqu'une propriété ou une contrainte n'est pas définie, l'IA d'implémentation reste libre de faire un choix raisonnable.

Exemple :

si l'Agent ne précise ni :

- fournisseur ;
- modèle ;
- température ;
- framework ;
- runtime ;

l'IA d'implémentation peut choisir ces éléments en fonction :

- de la mission ;
- du comportement attendu ;
- des relations du modèle ;
- des contraintes globales du système ;
- de l'état de l'art au moment de l'implémentation.

L'absence d'une valeur ne signifie donc pas nécessairement :

```text
TODO
```

Elle peut signifier :

```text
libre choix d'implémentation
```

---

## 11. Relations

Les relations sont définies dans `specs/60-relations/relations.md` et `specs/60-relations/relation-matrix.md`.

L'Agent devra pouvoir participer à des relations permettant notamment de représenter, si nécessaire :

- l'utilisation d'un Model ;
- l'utilisation d'un Tool ;
- l'accès à une Memory ;
- l'accès à une Knowledge Base ;
- la communication avec un autre Agent ;
- la délégation vers un autre Agent ;
- l'interaction avec un humain ;
- le déploiement sur une infrastructure.

Cette liste n'introduit pas elle-même de relation ; les mappings normatifs sont ceux de `relations.md`.

Pour chaque cas, les relations UML existantes devront être examinées avant d'introduire un stéréotype Knowhere supplémentaire.

---

## 12. Interfaces

Un Agent étant représenté comme `Component`, UML permet de lui associer des interfaces fournies ou requises.

Knowhere doit conserver cette possibilité.

Cependant, une interface ne doit pas être rendue obligatoire pour créer un Agent simple.

Conformément à KISS :

```text
«Agent»
ResearchAgent
```

avec une mission correctement définie doit déjà constituer un modèle utile.

Les interfaces sont ajoutées lorsque le niveau de détail du projet le nécessite.

---

## 13. Type et instance

Le composant `Agent` décrit par défaut un **type architectural**.

Exemple :

```text
«Agent»
ResearchAgent
```

définit ce qu'est le ResearchAgent.

Une occurrence concrète :

```text
research-agent-prod-01
```

peut être représentée comme une instance lorsque cette distinction apporte une information utile.

Par défaut, Knowhere ne demande pas de représenter les instances runtime.

---

## 14. Vues UML

Un Agent doit pouvoir participer à plusieurs vues du même modèle.

### 14.1 Vue structurelle

Le `Component Diagram` constitue la vue naturelle pour représenter :

- les Agents ;
- leurs dépendances ;
- leurs interfaces ;
- leurs relations avec les autres composants.

### 14.2 Sequence Diagram

Un Agent peut participer à une interaction sous forme de `Lifeline` typée ou liée au `Component` représentant l'Agent.

Le même concept sémantique doit être conservé.

### 14.3 Activity Diagram

Un Activity Diagram peut représenter un workflow auquel l'Agent participe.

La responsabilité d'une action est exprimée par une partition d'activité représentant l'Agent (`45-mappings-uml/workflow.md`, `WF-004`).

### 14.4 State Machine Diagram

Une State Machine peut représenter le cycle de vie comportemental d'un Agent lorsque ce niveau de détail apporte une valeur architecturale.

Une State Machine possédée par l'Agent décrit son cycle de vie (`45-mappings-uml/state-machine.md`, `SM-002`).

### 14.5 Deployment Diagram

Un Deployment Diagram peut montrer :

- le déploiement du composant Agent ;
- ou, lorsque cela est nécessaire, une instance concrète de celui-ci.

L'utilisation d'instances reste optionnelle.

---

## 15. Représentation visuelle

L'Agent conserve la représentation UML d'un `Component`.

Le stéréotype doit être visible :

```text
«Agent»
ResearchAgent
```

Knowhere ne doit pas introduire une forme graphique radicalement différente si la notation UML standard reste lisible.

Une iconographie complémentaire pourra être utilisée dans la Toolbox ou la documentation, mais elle ne doit pas porter une sémantique absente du modèle.

---

## 16. Exemple minimal conforme

```text
«Agent»
ResearchAgent

mission:
Rechercher et synthétiser les informations nécessaires
pour répondre à une demande utilisateur.
```

Aucun Model, Tool, fournisseur ou paramètre d'inférence n'est imposé.

L'IA d'implémentation dispose donc d'une liberté importante sur les choix techniques.

---

## 17. Exemple enrichi conforme

```text
«Agent»
MarketingAgent

mission:
Proposer des concepts de campagne à partir d'un brief marketing.

creativity = high

behavior:
Éviter de répéter des concepts déjà rejetés.
```

`creativity` porte l'intention normalisée de créativité.

`behavior` complète cette information par une consigne qui n'est pas normalisée dans le cœur du langage.

L'implémentation peut traduire ces intentions au moyen du prompt, du Model, de paramètres d'inférence ou d'autres mécanismes.

---

## 18. Exemple de mauvaise spécification générique

```text
«Agent»
MarketingAgent

provider = OpenAI
model = gpt-x
temperature = 0.83
top_p = 0.94
max_tokens = 8192
```

Cette représentation ressemble davantage à une configuration technique qu'à une spécification architecturale.

Elle ne décrit pas clairement :

- la mission de l'Agent ;
- le comportement attendu ;
- la raison des choix techniques.

Ces paramètres ne doivent pas devenir le modèle générique de définition d'un Agent Knowhere.

---

## 19. Validation

Un `Agent` conforme doit respecter les règles suivantes.

### AG-V001 — Métaclasse

Le stéréotype `«Agent»` s'applique à `UML::Component`.

### AG-V002 — Nom

Le Component doit avoir un nom non vide.

### AG-V003 — Mission

`mission` doit être défini et non vide.

### AG-V004 — Behavior

`behavior` est optionnel.

Son absence ne rend pas l'Agent invalide.

### AG-V005 — Creativity

`creativity` est optionnel.

Lorsqu'il est défini, sa valeur doit être l'une des valeurs suivantes :

```text
low
medium
high
```

Aucune valeur par défaut n'est imposée.

### AG-V006 — Pas de paramètres d'inférence génériques

La spécification standard de l'Agent ne définit pas comme propriétés natives :

- `temperature` ;
- `top_p` ;
- `top_k` ;
- `max_tokens` ;
- `reasoning_effort`.

### AG-V007 — Pas de Model ou Provider natif

La spécification standard de l'Agent ne définit pas `model` ou `provider` comme propriétés natives.

Ces informations doivent être portées par les concepts ou contraintes appropriés lorsqu'elles sont nécessaires.

---

## 20. Décisions

### AG-001 — Agent = UML Component + «Agent»

Le concept `Agent` étend `UML::Component`.

**Statut : APPROUVÉ**

### AG-002 — Un Agent possède une mission

La propriété `mission` est obligatoire.

**Statut : APPROUVÉ**

### AG-003 — Le comportement libre reste disponible

La propriété optionnelle `behavior` permet d'exprimer en langage naturel les intentions comportementales qui ne sont pas normalisées par une propriété structurée.

**Statut : APPROUVÉ**

### AG-004 — Pas de paramètres d'inférence dans le cœur d'Agent

`temperature`, `top_p`, `top_k`, `max_tokens`, `reasoning_effort` et paramètres analogues ne sont pas des propriétés génériques d'Agent.

**Statut : APPROUVÉ**

### AG-005 — Model et Provider ne sont pas des propriétés natives d'Agent

Les informations relatives au Model et à son fournisseur sont modélisées séparément lorsque le niveau de détail le nécessite.

**Statut : APPROUVÉ**

### AG-006 — Un Agent n'est pas n'importe quel appel LLM

Le concept nécessite :

- une mission ;
- une capacité d'IA ;
- une latitude comportementale ou décisionnelle.

**Statut : APPROUVÉ**

### AG-007 — Les contraintes spécifiques restent hors du stéréotype générique

Les exigences propres à un projet doivent utiliser un mécanisme de contrainte plutôt que provoquer l'ajout de propriétés génériques à `Agent`.

**Statut : APPROUVÉ**

### AG-008 — Le lien vers un Model est optionnel

Un Agent n'est pas obligé de référencer explicitement un Model.

L'absence de relation vers un Model laisse ce choix à l'IA d'implémentation.

**Statut : APPROUVÉ**

### AG-009 — Creativity est un enum sémantique

La propriété optionnelle `creativity` utilise les valeurs :

```text
low
medium
high
```

Elle ne possède pas de valeur par défaut.

Elle exprime une intention sémantique et ne correspond pas directement à un paramètre technique.

**Statut : APPROUVÉ**

### AG-010 — Les propriétés sémantiques doivent cadrer l'implémentation

Lorsqu'une propriété Knowhere exprime une intention de haut niveau, sa spécification doit, lorsque cela apporte une valeur réelle, documenter les familles de mécanismes permettant de la satisfaire.

Ces indications encadrent l'IA d'implémentation sans lui imposer une technologie particulière.

**Statut : APPROUVÉ**

---

## 21. Questions résolues

### Q-AG-001 — Nom de la propriété de mission

Décision :

```text
mission
```

est préféré à `purpose`, `goal` ou `objective`.

`mission` représente la finalité principale de l'Agent.

**Statut : RÉSOLU.**

### Q-AG-002 — Nom de `behavior`

Décision :

```text
behavior
```

est conservé.

Cette propriété reste volontairement générale afin de fournir un mécanisme simple pour les comportements qui ne disposent pas encore d'une propriété normalisée.

**Statut : RÉSOLU.**

### Q-AG-003 — Une capacité IA doit-elle être explicitement reliée ?

Décision :

**Non.**

Un Agent utilise sémantiquement une capacité d'intelligence artificielle, mais la relation vers un futur concept `Model` n'est pas obligatoire.

L'architecte peut laisser ce choix à l'IA d'implémentation.

**Statut : RÉSOLU.**

### Q-AG-004 — Standardisation de `creativity`

StarUML supporte les Tags de type `enum` et les options prédéfinies.

Décision :

`creativity` est normalisée sous forme d'une propriété enum optionnelle :

```text
low
medium
high
```

Le texte libre `behavior` reste disponible en complément.

**Statut : RÉSOLU.**

---

## 22. Principe de réutilisation pour les futurs composants

La structure de cette spécification constitue le modèle de travail proposé pour les prochains composants.

Pour chaque futur composant :

1. définir sa sémantique ;
2. définir ce qui le distingue des concepts voisins ;
3. choisir la métaclasse UML ;
4. justifier ce choix ;
5. définir le minimum de propriétés ;
6. séparer intention et implémentation ;
7. identifier les relations potentielles sans les inventer prématurément ;
8. définir les règles de validation ;
9. fournir des exemples conformes et non conformes ;
10. soumettre les décisions structurantes aux Gardiens.

Une fois `Agent` validé, les composants suivants pourront être spécifiés en série en appliquant cette même philosophie.

---

**Fin du document v0.2**
