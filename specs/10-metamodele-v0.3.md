# Knowhere — Métamodèle

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha.2, à l'exception des éléments explicitement marqués « proposé »\
**Version :** 0.3  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3  
**Objet :** Définir comment Knowhere spécialise UML avant de définir les concepts métier tels que `Agent`, `Model`, `Tool`, `Memory`, etc.

---

## 1. Objet

Le présent document définit le cadre de métamodélisation de Knowhere.

Il ne définit pas encore le catalogue détaillé des concepts métier.

Son rôle est de répondre aux questions suivantes :

- comment Knowhere s'appuie sur UML ;
- quelles constructions UML doivent être réutilisées ;
- comment un concept Knowhere est associé à une métaclasse UML ;
- comment distinguer modèle, vues et représentations graphiques ;
- comment représenter les points de vue structurels et comportementaux ;
- comment conserver l'identité d'un même concept à travers plusieurs vues ;
- comment distinguer un type architectural d'une instance d'exécution ;
- comment définir propriétés, relations et contraintes ;
- dans quels cas Knowhere peut introduire une construction ou une vue spécifique ;
- quelles règles de simplicité doivent gouverner l'évolution du langage.

Le principe central est :

> Knowhere étend UML. Il ne crée pas un métamodèle parallèle à UML lorsque le métamodèle UML répond déjà correctement au besoin.

---

## 2. Positionnement de Knowhere par rapport à UML

### 2.1 UML reste le langage de base

Knowhere utilise UML comme langage de modélisation sous-jacent.

UML fournit déjà notamment :

- des éléments structurels ;
- des éléments comportementaux ;
- des relations ;
- des interactions ;
- des états ;
- des activités ;
- des instances ;
- des artefacts ;
- des nœuds de déploiement ;
- des mécanismes d'extension par profils et stéréotypes.

Knowhere ne doit pas recréer ces mécanismes sans justification.

### 2.2 Knowhere est une spécialisation métier

Knowhere ajoute à UML une sémantique propre aux systèmes d'intelligence artificielle et aux architectures agentiques.

Cette spécialisation doit être exprimée principalement au moyen de :

- profils UML ;
- stéréotypes ;
- propriétés de stéréotypes ;
- contraintes ;
- spécialisations ou restrictions de relations existantes ;
- règles de cohérence entre éléments et vues.

L'extension StarUML est l'outil permettant de rendre cette spécialisation simple à utiliser.

### 2.3 Le profil est sémantique, la Toolbox est ergonomique

Il faut distinguer :

- **la sémantique Knowhere**, définie dans `/specs` ;
- **le profil UML**, qui projette cette sémantique sur UML ;
- **la Toolbox StarUML**, qui facilite la création et l'utilisation des éléments ;
- **les diagrammes**, qui constituent des vues du modèle.

La présence d'un bouton `Agent` dans la Toolbox ne définit pas ce qu'est un Agent.

La définition de l'Agent devra résider dans `/specs`.

---

## 3. Principe KISS appliqué au métamodèle

Knowhere applique le principe :

> **KISS — Keep It Simple.**

La solution la plus simple qui conserve la sémantique utile doit être privilégiée.

Cela implique notamment :

- ne pas introduire une nouvelle métaclasse conceptuelle si UML fournit déjà une construction adaptée ;
- ne pas introduire un nouveau type de relation si une relation UML existante exprime correctement le besoin ;
- ne pas créer un nouveau type de diagramme si un diagramme UML existant fournit une vue adaptée ;
- limiter le nombre de propriétés obligatoires ;
- éviter les paramètres de configuration qui n'ont pas de valeur architecturale ;
- permettre une utilisation progressive du langage.

Un utilisateur doit pouvoir créer un modèle Knowhere utile sans maîtriser l'ensemble du métamodèle UML.

La sophistication interne de l'implémentation ne doit pas être imposée à l'utilisateur.

---

## 4. Modèle et vue

### 4.1 Le modèle

Le **modèle** contient les éléments sémantiques représentant l'architecture.

Exemples futurs possibles :

- Agent ;
- Model ;
- Tool ;
- Memory ;
- Human Approval ;
- Runtime ;
- External System.

Ces exemples ne sont pas définis normativement dans le présent document.

### 4.2 La vue

Une **vue** montre un aspect du modèle dans un but donné.

Une vue peut répondre par exemple à une question telle que :

- Quels composants existent ?
- Comment sont-ils reliés ?
- Qui interagit avec le système ?
- Dans quel ordre les composants communiquent-ils ?
- Quel workflow est exécuté ?
- Quels états un composant peut-il prendre ?
- Où les composants sont-ils déployés ?

### 4.3 Un diagramme n'est pas un modèle indépendant

Deux diagrammes représentant le même système ne doivent pas créer deux architectures indépendantes.

Ils sont deux vues du même modèle.

Lorsque UML et StarUML permettent de réutiliser directement le même élément de modèle dans plusieurs diagrammes, cette réutilisation doit être privilégiée.

Lorsque la notation UML nécessite un élément propre à une vue, cet élément doit référencer le concept sémantique commun plutôt que dupliquer sa définition.

Exemple conceptuel :

- un `Agent` peut être défini comme classifier dans une vue structurelle ;
- une `Lifeline` dans un diagramme de séquence peut représenter ou être typée par cet Agent ;
- les propriétés de l'Agent ne doivent pas être recopées manuellement sur la Lifeline comme s'il s'agissait d'un nouvel Agent.

Cette règle devra être vérifiée concrètement avec les capacités de StarUML pour chaque type de diagramme.

---

## 5. Points de vue structurels et comportementaux

Knowhere doit permettre de représenter à la fois :

- la structure du système ;
- son comportement.

Il ne doit cependant pas recréer la séparation déjà fournie par UML.

### 5.1 Point de vue structurel

Le point de vue structurel répond notamment aux questions :

- quels éléments composent le système ;
- quels éléments dépendent les uns des autres ;
- quelles capacités sont disponibles ;
- quelles ressources sont utilisées ;
- quels éléments contiennent ou agrègent d'autres éléments ;
- comment le système est déployé.

Diagrammes UML potentiellement pertinents :

| Besoin                         | Diagramme UML à considérer |
| ------------------------------ | -------------------------- |
| Structure logique des concepts | Class Diagram              |
| Architecture de composants     | Component Diagram          |
| Organisation en ensembles      | Package Diagram            |
| Instances concrètes            | Object Diagram             |
| Infrastructure et exécution    | Deployment Diagram         |

Cette table n'impose pas encore quels diagrammes seront utilisés pour chaque concept Knowhere.

### 5.2 Point de vue comportemental

Le point de vue comportemental répond notamment aux questions :

- qui interagit avec le système ;
- quelles interactions ont lieu ;
- dans quel ordre ;
- quel processus est exécuté ;
- quelles décisions sont prises ;
- quels états sont possibles ;
- quelles transitions existent.

Diagrammes UML potentiellement pertinents :

| Besoin                                     | Diagramme UML à considérer |
| ------------------------------------------ | -------------------------- |
| Objectifs et interactions avec des acteurs | Use Case Diagram           |
| Interactions ordonnées dans le temps       | Sequence Diagram           |
| Workflow ou orchestration                  | Activity Diagram           |
| Cycle de vie et états                      | State Machine Diagram      |

### 5.3 Aucun diagramme Knowhere spécifique par défaut

À ce stade :

> **Knowhere ne définit aucun type de diagramme propre.**

Knowhere enrichit les diagrammes UML existants.

Un nouveau type de vue ou de diagramme ne pourra être envisagé que si les diagrammes UML existants sont :

- sémantiquement insuffisants ; ou
- disproportionnellement complexes pour représenter le besoin ; ou
- inadaptés à un point de vue métier propre aux systèmes agentiques.

Toute proposition de nouveau diagramme doit donc répondre à la question :

> Pourquoi les diagrammes UML existants ne suffisent-ils pas ?

---

## 6. Concept Knowhere

### 6.1 Définition

Un **Concept Knowhere** représente une sémantique propre aux architectures d'IA ou aux systèmes agentiques.

Un Concept Knowhere n'est pas automatiquement une nouvelle classe du métamodèle.

Il doit, autant que possible, être défini comme une spécialisation d'une construction UML existante.

### 6.2 Informations minimales

Chaque concept concret devra définir au minimum :

- `id` : identifiant stable du concept ;
- `label` : nom destiné à l'humain ;
- `definition` : définition sémantique ;
- `umlMetaclass` : métaclasse UML utilisée ;
- `stereotype` : stéréotype Knowhere associé ;
- `properties` : propriétés Knowhere éventuelles ;
- `constraints` : contraintes éventuelles ;
- `allowedRelationships` : relations pertinentes ou autorisées ;
- `applicableViews` : vues UML dans lesquelles le concept peut être utilisé.

Le format machine exact de ces informations sera défini ultérieurement dans `/specs`.

### 6.3 Test d'admission d'un nouveau concept

Avant d'ajouter un concept Knowhere, il faut pouvoir répondre positivement aux questions suivantes :

1. Le concept porte-t-il une information architecturale utile ?
2. Cette information est-elle distincte de concepts déjà présents ?
3. Le concept ne peut-il pas être représenté simplement par une construction UML existante sans stéréotype supplémentaire ?
4. Le concept sera-t-il compréhensible par un utilisateur non expert du métamodèle UML ?
5. Son introduction simplifie-t-elle réellement la description d'un système agentique ?

Si plusieurs réponses sont négatives, le concept ne devrait probablement pas être ajouté.

---

## 7. Choix d'une métaclasse UML

### 7.1 Principe

Chaque concept Knowhere doit être rattaché à la métaclasse UML la plus proche de sa sémantique réelle.

Le choix ne doit pas être dicté uniquement par la facilité de rendu dans StarUML.

### 7.2 Méthode de sélection

Pour chaque concept candidat :

1. définir d'abord sa sémantique sans parler de StarUML ;
2. identifier les métaclasses UML plausibles ;
3. comparer leurs sémantiques ;
4. sélectionner celle qui représente le mieux le concept ;
5. vérifier que StarUML permet réellement de l'utiliser comme prévu ;
6. documenter tout compromis.

### 7.3 Prototype != décision

Historique : le premier prototype StarUML représentait `Agent` par une `Class`.

Ce choix d'outillage démontrait la mécanique de Toolbox et de stéréotype ; il ne constituait pas une décision normative.

Le choix définitif a été effectué lors de la spécification du concept : `Agent` étend `UML::Component` (`AG-001`, `specs/20-composants/agent.md`).

---

## 8. Un concept peut-il étendre plusieurs métaclasses UML ?

Cette possibilité doit rester ouverte mais être utilisée avec prudence.

Un concept métier pourrait théoriquement devoir apparaître sous plusieurs formes UML selon le contexte.

Cependant, multiplier les extensions risque :

- de rendre la sémantique ambiguë ;
- de compliquer l'implémentation StarUML ;
- de rendre les règles de validation difficiles à comprendre ;
- de violer le principe KISS.

Règle proposée :

> Un concept Knowhere doit avoir une représentation UML principale. Une extension à plusieurs métaclasses ne doit être utilisée que si elle apporte un bénéfice clair et évite une duplication sémantique.

La capacité exacte de StarUML à gérer proprement ce cas doit être vérifiée avant toute décision concrète.

---

## 9. Type et instance

Cette distinction UML est importante pour Knowhere.

### 9.1 Type

Un type décrit une définition réutilisable.

Exemples conceptuels possibles :

- un type d'Agent ;
- un type de Model ;
- un type de Tool ;
- un type de Runtime.

### 9.2 Instance

Une instance représente une occurrence concrète d'un type.

Exemples conceptuels possibles :

- une instance précise d'un Agent en exécution ;
- un endpoint particulier d'un modèle ;
- un runtime déployé dans un environnement donné.

### 9.3 Règle (`MM-006`)

Par défaut, Knowhere doit privilégier la modélisation au niveau **architecture/type**.

Les instances ne doivent être introduites que lorsque le besoin architectural exige de distinguer des occurrences concrètes.

Cela permet de préserver la simplicité des diagrammes.

### 9.4 Implication UML

Knowhere doit conserver la distinction UML entre :

- `Classifier` ou construction équivalente pour définir un type ;
- `InstanceSpecification`, `Lifeline`, nœud de déploiement ou autre élément approprié lorsqu'une occurrence concrète doit être représentée.

Le mapping exact dépendra du concept et du diagramme.

---

## 10. Propriétés

### 10.1 Principe

Une propriété Knowhere représente une information architecturale utile.

Une propriété ne doit pas être ajoutée simplement parce qu'un framework, une API ou un fournisseur expose un paramètre.

### 10.2 Test d'admission d'une propriété

Une propriété est une bonne candidate si elle influence au moins un aspect significatif tel que :

- architecture ;
- comportement ;
- interfaces ;
- dépendances ;
- sécurité ;
- performance ;
- coût ;
- déploiement ;
- contraintes d'exploitation ;
- conformité ;
- choix d'implémentation majeur.

### 10.3 Architecture versus configuration

Knowhere ne doit pas devenir un fichier de configuration graphique.

Exemples de paramètres qui devront être discutés :

- `temperature` ;
- `top_p` ;
- `max_tokens` ;
- `reasoning_effort` ;
- timeout ;
- nombre de retries.

Ces paramètres peuvent être importants dans certains contextes, mais ils ne sont pas automatiquement des propriétés architecturales.

Règle (`MM-008`, `Q-005`) :

> Une propriété de configuration fine ne doit apparaître dans le modèle que lorsqu'elle participe réellement à la décision ou à la contrainte d'architecture.

### 10.4 Propriétés obligatoires

Le nombre de propriétés obligatoires doit être minimal.

Par défaut, une propriété est optionnelle sauf si l'absence de cette propriété rend le concept ambigu, invalide ou inutilisable.


À partir de `0.1.0-alpha.2`, un `«Prompt»` peut déclarer un contrat d'entrée facultatif (`PR-004`). Son marqueur explicite `declaresInputs` donne aux attributs UML qu'il possède le sens d'entrées typées du Prompt. Leur multiplicité indique si une valeur est obligatoire. Voir [Prompt](30-artifacts/prompt.md).

### 10.5 Intention avant mécanisme

Knowhere doit décrire prioritairement **ce que le système doit faire ou être**, et non la manière technique précise de l'obtenir.

Exemple :

```text
creativity = high
```

exprime une intention comportementale.

Une implémentation conforme peut satisfaire cette intention au moyen :

- du system prompt ;
- du choix du modèle ;
- de paramètres d'inférence ;
- d'un mécanisme de génération ou de sélection ;
- d'une combinaison de plusieurs mécanismes.

À l'inverse :

```text
temperature = 0.8
```

décrit déjà un mécanisme de configuration particulier et ne doit donc pas devenir une propriété générique du langage uniquement parce qu'un fournisseur ou un framework l'expose.

Règle :

> Lorsque le besoin peut être exprimé par une propriété sémantique indépendante de la technologie, cette propriété doit être préférée au paramètre technique servant à l'implémenter.

### 10.6 Contraintes technologiques explicites

Knowhere n'interdit pas à l'architecte d'imposer une technologie.

Si le besoin réel est :

```text
Le système DOIT utiliser GPT-5.6
```

ou :

```text
Les données DOIVENT rester dans une infrastructure on-premise
```

alors ce choix fait partie de la spécification et doit être représentable.

La différence est que la technologie est alors une **contrainte explicite**, et non un détail d'implémentation introduit sans nécessité.

La spécification doit donc distinguer :

- une intention ou qualité attendue ;
- une contrainte imposée ;
- un mécanisme d'implémentation choisi librement par l'implémenteur.

### 10.7 Contraintes et préférences

Toutes les intentions n'ont pas la même force normative.

Knowhere doit pouvoir distinguer au minimum :

- **contrainte** : exigence qui doit être respectée ;
- **préférence / objectif de qualité** : caractéristique souhaitée pouvant nécessiter une interprétation ou un compromis.

Exemples conceptuels :

```text
dataResidency = EU          -> contrainte
humanApproval = required    -> contrainte
creativity = high           -> préférence / objectif de qualité
responseStyle = concise     -> préférence / objectif de qualité
```

Le mécanisme exact de représentation de cette distinction sera défini avec les propriétés concrètes et doit rester conforme au principe KISS.

### 10.8 Principe de liberté par omission

L'absence d'une propriété optionnelle ne doit pas être interprétée automatiquement comme une erreur ou comme une information inconnue à compléter.

Sauf règle contraire explicitement définie dans `/specs` :

> ce qui n'est pas imposé par le modèle reste libre pour l'implémentation.

Exemple :

si aucun fournisseur ni modèle n'est imposé, l'IA d'implémentation peut sélectionner la solution qui satisfait le mieux les intentions et contraintes du modèle.

Cette liberté ne l'autorise pas à ignorer une exigence exprimée.

Elle lui permet seulement de choisir les moyens techniques lorsque Knowhere ne les impose pas.

---

## 11. Relations

### 11.1 Réutilisation des relations UML

Knowhere doit réutiliser les relations UML existantes lorsque leur sémantique convient.

Exemples à considérer selon le besoin :

- Association ;
- Dependency ;
- Generalization ;
- Realization ;
- Aggregation / Composition ;
- Information Flow ;
- Message ;
- Control Flow ;
- Object Flow ;
- Transition ;
- Deployment.

Cette liste ne constitue pas une liste de relations Knowhere autorisées.

### 11.2 Pas de flèche générique par défaut

Knowhere ne doit pas introduire une relation générique `connects-to` ou équivalente simplement pour permettre de relier deux blocs.

Une relation doit avoir une signification.

### 11.3 Spécialisation

Si une sémantique métier importante ne peut pas être exprimée suffisamment clairement avec la relation UML seule, Knowhere peut définir un stéréotype de relation.

Exemple conceptuel non normatif :

```text
Dependency + «uses»
```

plutôt que créer une relation entièrement indépendante de UML.

### 11.4 Relations comportementales

Les interactions dynamiques doivent autant que possible utiliser la sémantique du diagramme UML concerné.

Exemples :

- `Message` dans un Sequence Diagram ;
- `Control Flow` dans un Activity Diagram ;
- `Transition` dans une State Machine.

Knowhere peut enrichir ces relations mais ne doit pas les remplacer arbitrairement.

---

## 12. Contraintes

### 12.1 Définition

Une contrainte exprime une règle qu'un modèle Knowhere doit respecter.

Exemples futurs possibles :

- relation interdite entre deux concepts ;
- cardinalité minimale ;
- propriété obligatoire dans un contexte particulier ;
- incohérence entre deux propriétés ;
- élément requis lorsqu'une capacité est activée.

### 12.2 Indépendance de l'outil

Les contraintes doivent être définies dans `/specs`.

Elles ne doivent pas exister uniquement sous forme de code JavaScript dans l'extension StarUML.

Le code StarUML implémente la validation d'une règle ; il n'en est pas la définition canonique.

### 12.3 Formalisme

Knowhere ne choisit pas encore de formalisme obligatoire pour les contraintes.

Les possibilités futures peuvent inclure :

- règles structurées dans `/specs` ;
- expressions ;
- OCL lorsque pertinent ;
- validateurs générés ou implémentés.

Le choix devra respecter KISS.

---

## 13. Cohérence entre vues

### 13.1 Principe

Une information sémantique ne doit pas diverger selon le diagramme dans lequel elle apparaît.

Si plusieurs vues représentent le même concept :

- son identité doit rester commune ;
- ses propriétés architecturales doivent rester cohérentes ;
- les différences de notation propres au diagramme ne doivent pas créer une seconde définition.

### 13.2 Élément de vue spécifique

Certains diagrammes UML utilisent des éléments propres à la vue.

Une `Lifeline`, par exemple, n'est pas nécessairement le même élément UML que le classifier qu'elle représente.

Knowhere doit donc distinguer :

- l'**identité sémantique** du concept ;
- sa **représentation dans une vue**.

La représentation d'une vue doit référencer le concept sous-jacent lorsque UML le permet.

### 13.3 Duplication interdite par défaut

Créer manuellement plusieurs éléments portant le même nom et recopier leurs propriétés dans plusieurs diagrammes ne constitue pas une solution acceptable par défaut.

Si StarUML impose une duplication technique dans un cas précis, cette limitation devra être documentée et une stratégie de synchronisation ou de référence devra être envisagée.

---

## 14. Niveaux de détail

Knowhere doit permettre une complexité progressive.

Cependant, le présent métamodèle ne définit pas encore des niveaux formels tels que :

- conceptuel ;
- logique ;
- technique ;
- déploiement.

Ces termes peuvent être utiles mais risquent aussi de créer une taxonomie supplémentaire.

Règle actuelle :

> Utiliser d'abord les différents diagrammes et mécanismes UML pour fournir le niveau de détail nécessaire.

Des niveaux Knowhere formels ne seront introduits que si les vues UML seules ne permettent pas de guider suffisamment l'utilisateur.

---

## 15. Extension spécifique à Knowhere

### 15.1 Conditions

Une construction propre à Knowhere ne doit être introduite que si :

1. un besoin réel est identifié ;
2. UML ne fournit pas de solution satisfaisante ;
3. le gain de compréhension ou d'utilisabilité est significatif ;
4. la solution reste cohérente avec les autres vues ;
5. la complexité supplémentaire est justifiée.

### 15.2 Nouveau diagramme

La création d'un nouveau type de diagramme doit être considérée comme une exception.

Avant toute création, une analyse doit comparer au minimum :

- Class Diagram ;
- Component Diagram ;
- Deployment Diagram ;
- Use Case Diagram ;
- Sequence Diagram ;
- Activity Diagram ;
- State Machine Diagram ;

selon le besoin concerné.

### 15.3 Nouveau type d'élément non UML

Un élément entièrement nouveau, sans projection UML claire, constitue également une exception.

Avant de l'introduire, il faut démontrer qu'un stéréotype d'une métaclasse existante n'est pas suffisant.

---

## 16. StarUML

### 16.1 Rôle

StarUML est l'environnement de modélisation principal de Knowhere.

Il ne constitue pas la définition du langage.

### 16.2 Responsabilités de l'extension

L'extension Knowhere peut notamment :

- exposer les concepts dans la Toolbox ;
- appliquer les stéréotypes ;
- créer les propriétés ;
- faciliter la sélection des relations appropriées ;
- limiter les choix incohérents ;
- afficher les propriétés importantes ;
- valider le modèle ;
- faciliter la navigation entre vues ;
- exporter le modèle.

### 16.3 Principe UX

L'utilisateur ne doit pas devoir connaître le détail des métaclasses UML pour utiliser Knowhere.

Par exemple, l'utilisateur doit pouvoir choisir :

```text
Agent
```

dans la Toolbox.

L'extension est responsable de créer le bon élément UML et d'appliquer le bon stéréotype selon la définition validée du langage.

Le métamodèle peut être rigoureux sans rendre l'interface compliquée.

---

## 17. Modèle indépendant de StarUML

Knowhere doit rester conceptuellement indépendant de StarUML.

Cela signifie que la définition :

```text
Agent = UML Component + «Agent»
```

retenue par `AG-001`, est une décision de métamodèle, et non une conséquence d'une API particulière de StarUML.

Cette indépendance permettra notamment :

- la consommation par une IA ;
- l'export vers un format structuré ;
- une validation indépendante ;
- une éventuelle implémentation future dans un autre outil ;
- la pérennité de la spécification.

---

## 18. Consommation machine et export sémantique

### 18.1 Cas d'usage principal

Le cas d'usage cible est le suivant :

```text
Humain
  ↓
Modèle Knowhere dans StarUML
  ↓
Projet StarUML (.mdj / JSON)
  ↓
IA d'implémentation
  ↓
Système agentique
```

L'humain exprime l'architecture, les intentions, les qualités attendues et les contraintes.

L'IA d'implémentation lit le modèle et choisit les mécanismes techniques permettant de satisfaire cette spécification.

### 18.2 Le fichier MDJ n'est pas la définition du langage

Le fichier `.mdj` peut être utilisé comme représentation machine initiale du modèle StarUML.

Cependant :

- `/specs` définit la sémantique Knowhere ;
- le `.mdj` transporte une instance de modèle ;
- la structure interne propre à StarUML ne doit pas devenir la définition conceptuelle du langage.

L'IA qui interprète le `.mdj` doit donc le lire à la lumière de la spécification Knowhere.

### 18.3 Contrat de l'IA d'implémentation

Une IA chargée d'implémenter un modèle Knowhere :

- DOIT respecter les contraintes explicites ;
- DOIT préserver la sémantique définie par `/specs` ;
- DEVRAIT satisfaire les préférences et objectifs de qualité exprimés ;
- PEUT choisir librement les mécanismes techniques non imposés ;
- NE DOIT PAS transformer silencieusement une préférence en contrainte technique arbitraire ;
- NE DOIT PAS ignorer une contrainte parce qu'un autre choix technique lui paraît préférable ;
- DOIT signaler une exigence impossible, contradictoire ou suffisamment ambiguë pour empêcher une implémentation fiable.

### 18.4 Export dédié éventuel

Si le `.mdj` s'avère ultérieurement :

- trop couplé à StarUML ;
- trop verbeux ;
- insuffisamment stable ;
- difficile à interpréter de manière déterministe ;

Knowhere pourra définir un export sémantique plus simple.

Un tel export devra permettre de retrouver au minimum :

- l'identité des concepts ;
- leur type Knowhere ;
- leur correspondance UML ;
- leurs propriétés ;
- leurs relations ;
- leurs contraintes ;
- leurs préférences ou objectifs de qualité ;
- leurs références entre vues.

La position des blocs dans un diagramme est secondaire.

Conformément à KISS, aucun format d'export supplémentaire ne doit être introduit tant que le `.mdj` répond correctement au cas d'usage.

---

## 19. Critères de qualité du métamodèle

Le métamodèle Knowhere est considéré comme satisfaisant si :

- il exploite UML au lieu de le dupliquer ;
- il couvre les vues structurelles et comportementales ;
- un même concept peut être cohérent à travers plusieurs vues ;
- les concepts Knowhere ajoutent une vraie sémantique métier ;
- la distinction type/instance reste claire ;
- les relations ont un sens précis ;
- les propriétés architecturales sont distinguées de la configuration fine ;
- l'intention est distinguée du mécanisme d'implémentation ;
- les contraintes peuvent être distinguées des préférences ;
- ce qui n'est pas spécifié laisse une liberté d'implémentation explicite ;
- peu de propriétés sont obligatoires ;
- l'utilisateur n'a pas besoin de maîtriser UML en profondeur ;
- le modèle peut être interprété indépendamment de StarUML ;
- la validation peut être automatisée progressivement ;
- l'ensemble reste conforme au principe KISS.

---

## 20. Décisions du métamodèle

Les décisions suivantes sont approuvées comme fondations du métamodèle.

### MM-001 — UML est le métamodèle de base

Knowhere spécialise UML et ne crée pas un métamodèle parallèle sans nécessité.

**Statut : APPROUVÉ**

### MM-002 — Profil et stéréotypes comme mécanisme principal

Les concepts Knowhere sont représentés prioritairement par des profils UML, stéréotypes, propriétés et contraintes.

**Statut : APPROUVÉ**

### MM-003 — Réutilisation des diagrammes UML

Knowhere ne crée pas de type de diagramme propre par défaut.

**Statut : APPROUVÉ**

### MM-004 — Structure et comportement

Knowhere couvre à la fois les points de vue structurels et comportementaux en réutilisant les diagrammes UML adaptés.

**Statut : APPROUVÉ**

### MM-005 — Modèle unique, vues multiples

Les différentes vues d'une architecture doivent partager la même identité sémantique lorsque cela est possible.

Les éléments propres à une vue doivent référencer l'élément sémantique sous-jacent plutôt que le redéfinir.

**Statut : APPROUVÉ**

### MM-006 — Type avant instance

La modélisation Knowhere privilégie par défaut le niveau type/architecture.

Les instances sont introduites lorsque le besoin l'exige.

**Statut : APPROUVÉ**

### MM-007 — Réutilisation des relations UML

Une relation UML existante est utilisée tant qu'elle exprime correctement le besoin.

Un stéréotype de relation peut être ajouté si une sémantique métier supplémentaire est nécessaire.

**Statut : APPROUVÉ**

### MM-008 — Propriétés architecturales uniquement

Une propriété n'est ajoutée au modèle que si elle porte une information utile à l'architecture ou à une contrainte significative.

Knowhere n'a pas vocation à recopier tous les paramètres de configuration des frameworks et fournisseurs.

**Statut : APPROUVÉ**

### MM-009 — KISS et complexité progressive

Le modèle minimal doit être utile avec peu d'éléments et peu de propriétés obligatoires.

La complexité est ajoutée uniquement lorsque le besoin le justifie.

**Statut : APPROUVÉ**

### MM-010 — StarUML est une implémentation

StarUML est l'environnement principal de modélisation, mais la définition du langage reste indépendante de l'outil et réside dans `/specs`.

**Statut : APPROUVÉ**


### MM-011 — Intention avant implémentation

Knowhere décrit prioritairement l'intention, les capacités, les qualités attendues et les contraintes du système.

Les mécanismes techniques utilisés pour les satisfaire sont choisis par l'implémenteur, humain ou IA, sauf lorsqu'ils sont explicitement imposés.

**Statut : APPROUVÉ**

### MM-012 — Les contraintes technologiques restent possibles

Knowhere peut imposer une technologie, un fournisseur, un modèle ou un mécanisme précis lorsque cette exigence est volontaire et fait réellement partie du cahier des charges.

Un choix technologique explicite est alors une contrainte de la spécification.

**Statut : APPROUVÉ**

### MM-013 — Contraintes et préférences sont distinctes

Knowhere doit pouvoir distinguer une exigence obligatoire d'un objectif ou d'une préférence comportementale.

Le mécanisme concret de représentation doit rester simple et sera précisé lors de la définition des propriétés concernées.

**Statut : APPROUVÉ**

### MM-014 — Liberté par omission

Sauf règle contraire, une propriété optionnelle absente laisse le choix à l'implémenteur.

L'absence d'une valeur ne doit pas provoquer l'invention d'une contrainte technique non demandée.

**Statut : APPROUVÉ**

---

## 21. Résolution des questions ouvertes

### Q-001 — Quelle métaclasse principale pour les composants logiques ?

Décision :

> Pour `Agent`, `Component` est la métaclasse UML retenue.

Cette décision ne signifie pas que tous les futurs concepts Knowhere doivent étendre `Component`.

Chaque concept devra rester analysé selon sa propre sémantique.

Par exemple, un futur `Model`, `Tool`, `Prompt`, `Policy` ou `Credential` ne devra pas être forcé artificiellement dans `Component` si une autre métaclasse UML est plus adaptée.

Justification initiale pour `Agent` :

- un Agent est envisagé comme une unité logicielle identifiable ;
- il peut fournir ou requérir des interfaces ;
- il peut participer à une architecture de composants ;
- il peut être typé et instancié ;
- il peut être représenté dans plusieurs vues UML ;
- cette représentation paraît plus proche de sa nature architecturale qu'une simple `Class`.

**Statut : CONFIRMÉ par `AG-001` (`specs/20-composants/agent.md`).**

### Q-002 — Jusqu'où va la notion de comportement ?

Décision :

Les mécanismes UML existants sont utilisés par défaut.

Des sémantiques agentiques spécialisées telles que :

- delegation ;
- routing ;
- retry ;
- fallback ;
- handoff ;
- approval ;
- tool invocation ;

ne sont introduites dans Knowhere que si au moins une des conditions suivantes est remplie :

1. elles sont nécessaires pour exprimer une information architecturale importante ;
2. leur introduction réduit la complexité du modèle ou de son interprétation ;
3. UML seul rend cette sémantique ambiguë ou disproportionnellement complexe.

L'existence courante d'un terme dans les frameworks agentiques ne constitue pas, à elle seule, une justification suffisante pour l'ajouter au langage.

**Statut : RÉSOLU.**

### Q-003 — Identité inter-vues

La documentation StarUML confirme le principe général suivant :

- un élément de modèle existant peut être glissé depuis le Model Explorer vers un diagramme afin de créer une vue qui référence cet élément de modèle ;
- dans un Sequence Diagram, un `Classifier` existant peut être glissé depuis l'Explorer afin de créer une `Lifeline` à partir de ce classifier ;
- `Component` est un `Classifier` dans le métamodèle utilisé par StarUML.

Cela confirme qu'un `Agent` basé sur `Component` peut, au minimum, conserver une continuité sémantique entre une vue structurelle et une vue d'interaction de type Sequence Diagram.

Cependant, la stratégie exacte doit encore être vérifiée expérimentalement pour :

- Activity Diagram ;
- State Machine Diagram ;
- Deployment Diagram ;
- les éventuelles vues nécessitant un élément UML intermédiaire.

Knowhere ne supposera pas que tous les diagrammes réutilisent directement le même objet UML.

La règle reste :

> lorsqu'une vue UML utilise un élément spécifique à la vue, celui-ci doit être relié ou typé par l'élément sémantique commun lorsque UML et StarUML le permettent.

**Statut : RÉSOLU** — vérifications V-001 à V-005 réalisées ; mappings : `45-mappings-uml/interaction.md`, `45-mappings-uml/workflow.md`, `45-mappings-uml/state-machine.md`, `40-deploiement/deployment.md`.

### Q-004 — Type et déploiement

Clarification :

Dans cette question, **Agent logique** désigne la définition architecturale ou le type d'Agent.

Exemple conceptuel :

```text
«Agent»
ResearchAgent
```

Un **Agent déployé**, lorsqu'il désigne une occurrence concrète de cette définition dans un environnement donné, est une instance.

Dans ce cas :

```text
ResearchAgent = type
research-agent-prod-01 = instance de ResearchAgent
```

La relation est donc bien une relation **type / instance**.

Cela n'implique pas que tout Deployment Diagram doive obligatoirement montrer des instances.

Selon le niveau de détail recherché, UML peut également représenter le déploiement d'un composant ou d'un artefact sur un Node sans exiger que chaque occurrence runtime soit explicitement instanciée.

Conformément à KISS :

> les instances ne seront introduites que lorsqu'il est utile de distinguer des occurrences concrètes.

**Statut : RÉSOLU** — mapping détaillé : `40-deploiement/deployment.md` (décision des Gardiens SB-1).

### Q-005 — Frontière architecture/configuration

Décision :

Knowhere exprime prioritairement :

- l'intention ;
- les capacités ;
- les qualités attendues ;
- les contraintes.

Les paramètres techniques servant à réaliser ces exigences relèvent de l'implémentation, sauf lorsqu'ils sont volontairement imposés comme contraintes.

Exemple :

```text
creativity = high
```

est une spécification Knowhere légitime.

```text
temperature = 0.8
```

est normalement un choix d'implémentation.

Si un projet impose explicitement `temperature = 0.8` pour une raison contractuelle ou technique, ce paramètre peut néanmoins devenir une contrainte spécifique du projet.

Conséquence (historique : premier prototype StarUML) :

`temperature` ne doit pas être considérée comme une propriété générique validée de `Agent`.

**Statut : RÉSOLU.**

---

## 22. Vérifications StarUML (réalisées)

Historique : avant l'implémentation, les vérifications suivantes ont contrôlé la réutilisation d'un même élément stéréotypé entre plusieurs vues. Elles ont toutes été réalisées (§23) :

### Test V-001 — Structure

Créer un `Component` stéréotypé représentant un Agent dans une vue structurelle.

### Test V-002 — Séquence

Réutiliser ce même `Component` comme type ou classifier d'une `Lifeline`.

Vérifier qu'une modification du nom ou des propriétés du concept source reste cohérente dans la vue de séquence.

### Test V-003 — Activity

Déterminer le mécanisme UML/StarUML le plus simple permettant de montrer qu'une action ou une partition est sous la responsabilité de l'Agent sans dupliquer la définition de l'Agent.

### Test V-004 — State Machine

Déterminer comment rattacher une State Machine au classifier représentant l'Agent et vérifier si StarUML conserve proprement cette association.

### Test V-005 — Deployment

Déterminer les deux cas utiles :

1. déploiement du type/composant ;
2. représentation éventuelle d'une instance concrète.

Vérifier la manière dont StarUML matérialise ces deux cas.

Ces tests sont des vérifications d'outillage.

Ils ne doivent pas modifier la sémantique Knowhere.

---

## 23. État

Les décisions `MM-001` à `MM-014` sont approuvées.

Les vérifications V-001 à V-005 ont été réalisées dans StarUML. Leurs résultats sont formalisés dans :

- `20-composants/agent.md` (structure) ;
- `45-mappings-uml/interaction.md` (V-002) ;
- `45-mappings-uml/workflow.md` (V-003) ;
- `45-mappings-uml/state-machine.md` (V-004) ;
- `40-deploiement/deployment.md` (V-005).

Chaque concept doit continuer à respecter en particulier :

- KISS ;
- intention avant implémentation ;
- distinction contrainte / préférence ;
- liberté par omission ;
- indépendance vis-à-vis des fournisseurs par défaut.

---

**Fin du document v0.3**
