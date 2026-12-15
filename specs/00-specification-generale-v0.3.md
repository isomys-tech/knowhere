# Knowhere — Spécification générale

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha.2, à l'exception des éléments explicitement marqués « proposé »\
**Version :** 0.3  
**Langue de référence :** Français  
**Projet :** Knowhere  
**Objet :** Définir le cadre fonctionnel, sémantique et documentaire du langage de modélisation Knowhere.

---

## 1. Objet du document

Knowhere est un projet visant à définir un langage de modélisation destiné aux architectures d'intelligence artificielle et aux systèmes agentiques.

Le projet doit permettre de :

- décrire une architecture agentique de manière structurée ;
- représenter cette architecture graphiquement dans StarUML ;
- documenter les composants et relations de manière compréhensible pour un humain ;
- fournir une documentation suffisamment formelle pour qu'une IA puisse lire, analyser et produire une architecture conforme ;
- utiliser, à terme, un modèle Knowhere comme base d'un cahier des charges technique pour l'implémentation d'un système agentique.

Le projet ne doit pas être réduit à une bibliothèque de symboles graphiques.

Le modèle doit porter une **sémantique exploitable**, indépendante de sa représentation graphique.

---

## 2. Principes fondamentaux

### 2.1 Le modèle prime sur le dessin

Un diagramme est une vue d'un modèle.

La représentation visuelle sert à comprendre le système, mais elle ne constitue pas à elle seule la définition de l'architecture.

Les informations importantes doivent être présentes dans le modèle et ne pas dépendre uniquement :

- de la position d'un élément ;
- de sa couleur ;
- de sa forme ;
- d'une annotation graphique ;
- d'une convention visuelle non formalisée.

### 2.2 Chaque concept doit avoir une utilité architecturale

Un composant ne doit être ajouté au langage que s'il permet de répondre à une question utile lors de la conception, de l'analyse ou de l'implémentation d'un système agentique.

Exemples de questions auxquelles Knowhere doit pouvoir répondre :

- Quel élément réalise le raisonnement ?
- Quel modèle d'IA est utilisé ?
- Quel fournisseur fournit ce modèle ?
- Quels outils un agent peut-il utiliser ?
- Quelle mémoire est disponible ?
- Quelle information circule entre les composants ?
- Qui peut déclencher une action ?
- Où une validation humaine est-elle nécessaire ?
- Quels composants ont accès à quelles données ?
- Quelles contraintes s'appliquent à l'exécution ?
- Quelle partie du système est externe ?
- Quels éléments doivent être déployés ensemble ou séparément ?

### 2.3 Simplicité avant exhaustivité

Knowhere doit rester suffisamment simple pour être utilisé réellement.

Le projet ne cherche pas à représenter dès la première version tous les concepts possibles des systèmes d'IA.

Un nouveau concept ne doit être introduit que lorsqu'il apporte une information architecturale utile et distincte.

### 2.4 La sémantique doit rester indépendante des fournisseurs

Le langage doit pouvoir décrire des architectures utilisant différents fournisseurs, modèles et technologies.

Par exemple, `OpenAI`, `Anthropic`, `Google`, `Ollama` ou un modèle local sont des valeurs possibles d'une architecture ; ils ne doivent pas devenir des concepts fondamentaux du langage sauf justification explicite.

### 2.5 La lisibilité humaine et la lisibilité machine sont toutes deux obligatoires

Knowhere doit pouvoir être utilisé :

- par un architecte humain ;
- par un développeur ;
- par un intégrateur ;
- par une IA chargée de concevoir ou analyser une architecture ;
- par une IA chargée ultérieurement d'en dériver un cahier des charges ou un plan d'implémentation.

Ces usages peuvent nécessiter des représentations différentes, mais ils doivent partager la même sémantique.

---

## 3. Source of Truth

La définition canonique de Knowhere réside dans le dossier :

```text
/specs
```

Le contenu de `/specs` constitue la **Source of Truth** du langage.

En cas de contradiction entre `/specs` et une autre représentation, `/specs` fait foi tant qu'une modification de la spécification n'a pas été explicitement approuvée.

Les éléments suivants doivent rester cohérents avec `/specs` :

- extension StarUML ;
- site de documentation ;
- README GitHub ;
- manuel destiné aux IA ;
- exemples ;
- diagrammes ;
- validateurs ;
- outils d'import/export ;
- futurs générateurs.

La spécification doit rester suffisamment structurée pour pouvoir être lue à la fois par un humain et par une machine.

---

## 4. Produits du projet

Knowhere comporte quatre produits principaux.

### 4.1 Spécification canonique

Localisation :

```text
/specs
```

Elle décrit :

- les concepts du langage ;
- leurs identifiants ;
- leur définition ;
- leurs propriétés ;
- leurs relations ;
- leurs contraintes ;
- leurs règles de validation ;
- les exemples conformes ;
- les exemples non conformes ;
- les règles générales du langage.

### 4.2 Extension StarUML

L'extension StarUML constitue l'interface principale de modélisation pour un humain.

Elle doit progressivement fournir :

- une Toolbox Knowhere ;
- des éléments spécialisés ;
- des stéréotypes UML ;
- des propriétés/tagged values ;
- des relations ;
- des règles de validation ;
- une représentation lisible ;
- des mécanismes d'import/export si nécessaires.

L'extension StarUML doit représenter la spécification Knowhere ; elle ne doit pas définir une sémantique indépendante.

### 4.3 Site de documentation humaine

Le site de documentation est destiné à l'utilisateur humain.

Technologie retenue :

- Astro ;
- Starlight ;
- génération statique ;
- Markdown/MDX ;
- JavaScript côté client limité au strict nécessaire.

Le site doit expliquer progressivement :

- ce qu'est Knowhere ;
- pourquoi le langage existe ;
- les concepts ;
- les relations ;
- les propriétés ;
- les règles de modélisation ;
- les patterns ;
- les anti-patterns ;
- l'utilisation de StarUML ;
- des exemples d'architectures complètes.

Les illustrations doivent privilégier **Diagram Design**.

Mermaid ne constitue pas le mécanisme graphique par défaut.

### 4.4 README GitHub

Le README est le point d'entrée du dépôt.

Il doit rester synthétique et contenir notamment :

- la raison d'être du projet ;
- son statut ;
- une vue générale ;
- l'installation ;
- un exemple minimal ;
- la structure du dépôt ;
- les liens vers la documentation détaillée.

### 4.5 Manuel utilisateur destiné aux IA

Un document spécifique doit permettre à une IA de comprendre et d'utiliser Knowhere.

Il doit être plus formel que le site destiné aux humains.

Il doit favoriser :

- les définitions explicites ;
- les identifiants stables ;
- les cardinalités ;
- les contraintes ;
- les relations autorisées ;
- les relations interdites ;
- les propriétés obligatoires ;
- les propriétés optionnelles ;
- les exemples valides ;
- les exemples invalides.

La terminologie normative suivante pourra être utilisée :

- **DOIT** ;
- **NE DOIT PAS** ;
- **DEVRAIT** ;
- **NE DEVRAIT PAS** ;
- **PEUT**.

---

## 5. Organisation du dossier `/specs`

Le README principal du projet est situé à la racine du dépôt :

```text
README.md
```

Il constitue le point d'entrée GitHub du projet.

Organisation actuelle de la Source of Truth :

```text
specs/
├── 00-specification-generale-v0.3.md
├── 10-metamodele-v0.3.md
├── 20-composants/      agent, model, tool, memory, knowledge-base, guardrail,
│                       router, orchestrator, data-store, mcp-server, external-system
├── 25-acteurs/         human
├── 30-artifacts/       prompt, template
├── 35-regles/          policy
├── 40-deploiement/     runtime, environment, deployment
├── 45-mappings-uml/    workflow, trigger, interaction, state-machine
├── 50-patterns/        human-approval
├── 60-relations/       relations, relation-matrix
└── 65-contraintes/     constraints
```

Cette organisation pourra évoluer si une autre organisation améliore clairement la lisibilité ou la consommation machine.

La hiérarchie des fichiers ne doit cependant pas devenir une deuxième sémantique implicite : les concepts doivent disposer d'identifiants explicites et stables.

---

## 6. Métamodèle général

### 6.1 Élément

Un **Élément Knowhere** représente un concept architectural identifiable dans un système agentique.

Chaque type d'élément doit définir au minimum :

- un identifiant de type stable ;
- un nom lisible ;
- une définition ;
- sa représentation UML ;
- ses propriétés ;
- les relations qu'il peut établir ou recevoir ;
- ses contraintes éventuelles.

### 6.2 Relation

Une **Relation Knowhere** représente un lien sémantique entre deux éléments.

Une relation ne doit pas être choisie uniquement pour obtenir une flèche entre deux blocs.

Chaque relation doit définir :

- sa sémantique ;
- les types de source autorisés ;
- les types de destination autorisés ;
- sa cardinalité éventuelle ;
- sa représentation UML ;
- ses propriétés éventuelles.

### 6.3 Propriété

Une **Propriété** décrit une information attachée à un élément ou à une relation.

Chaque propriété doit préciser :

- un identifiant stable ;
- un libellé ;
- un type ;
- si elle est obligatoire ou optionnelle ;
- une valeur par défaut éventuelle ;
- les valeurs ou plages autorisées ;
- sa signification.

### 6.4 Identifiants

Les concepts doivent avoir des identifiants techniques stables, indépendants de leur traduction ou de leur libellé d'affichage.

Exemple :

```text
Libellé humain : Human Approval
Identifiant : human-approval
Stéréotype UML : HumanApproval
```

Une modification de libellé ne doit pas casser inutilement les modèles existants.

---

## 7. Intégration UML / StarUML

Knowhere doit s'appuyer sur UML de manière volontaire et cohérente.

Pour chaque type d'élément ou relation, la spécification doit indiquer :

- la métaclasse UML utilisée ;
- le stéréotype Knowhere ;
- les propriétés complémentaires ;
- la justification du choix.

Les stéréotypes doivent porter la sémantique spécifique à Knowhere.

Lorsque UML dispose déjà d'une relation adaptée, celle-ci doit être privilégiée plutôt que recréée sans raison.

Lorsqu'un compromis avec UML est nécessaire pour préserver l'utilisabilité :

1. le compromis doit être explicité ;
2. l'alternative UML stricte doit être identifiée ;
3. la décision doit être documentée.

---

## 8. Agent

Le concept `Agent` est défini normativement dans :

```text
specs/20-composants/agent.md
```

Décisions applicables : `AG-001` à `AG-010` (**APPROUVÉ**).

En synthèse :

- `Agent` = `UML::Component` + `«Agent»` ;
- `mission` est obligatoire ;
- `behavior` est optionnel ;
- `creativity` est un enum optionnel (`low`, `medium`, `high`) sans valeur par défaut ;
- `provider`, `model` et `temperature` ne sont pas des propriétés de l'Agent (`AG-004`, `AG-005`).

`provider` et `modelId` sont des propriétés optionnelles du concept `Model` (`MO-005`).

La version initiale de cette section, issue du premier prototype StarUML (`Agent` = `Class` avec `provider`, `model` et `temperature`), est remplacée par cette spécification.

---

## 9. Catalogue des concepts

Les concepts suivants sont spécifiés dans `/specs` :

| Concept | Fichier |
| --- | --- |
| Agent | `20-composants/agent.md` |
| Model | `20-composants/model.md` |
| Tool | `20-composants/tool.md` |
| Memory | `20-composants/memory.md` |
| Knowledge Base | `20-composants/knowledge-base.md` |
| Guardrail | `20-composants/guardrail.md` |
| Router | `20-composants/router.md` |
| Orchestrator | `20-composants/orchestrator.md` |
| Data Store | `20-composants/data-store.md` |
| MCP Server | `20-composants/mcp-server.md` |
| External System | `20-composants/external-system.md` |
| Human | `25-acteurs/human.md` |
| Prompt | `30-artifacts/prompt.md` |
| Template | `30-artifacts/template.md` |
| Policy | `35-regles/policy.md` |
| Runtime | `40-deploiement/runtime.md` |
| Environment | `40-deploiement/environment.md` |
| Deployment (mapping) | `40-deploiement/deployment.md` |
| Workflow (mapping UML) | `45-mappings-uml/workflow.md` |
| Trigger (mapping UML) | `45-mappings-uml/trigger.md` |
| Interaction (mapping UML) | `45-mappings-uml/interaction.md` |
| State Machine (mapping UML) | `45-mappings-uml/state-machine.md` |
| Human Approval (pattern) | `50-patterns/human-approval.md` |

Les concepts candidats suivants ne font **pas** partie de la spécification normative :

- Vector Store (cité uniquement comme exemple de mécanisme de stockage dans `data-store.md`) ;
- API ;
- Secret / Credential ;
- Deployment Unit.

Chaque concept candidat doit faire l'objet d'une analyse avant introduction.

---

## 10. Questions de la première itération — résolution

Les questions initiales de cette section ont été traitées par les spécifications détaillées.

| Question | Résolution |
| --- | --- |
| 10.1 Agent et Model | `Model` est un élément architectural autonome (`MO-001`). Le lien Agent → Model est optionnel (`AG-008`, `Q-AG-003`) et utilise `«uses»` (`RE-002`). |
| 10.2 Provider | `provider` est une propriété optionnelle de `Model` (`MO-005`), pas de `Agent` (`AG-005`). |
| 10.3 Paramètres d'inférence | Choix d'implémentation sauf contrainte explicite (`Q-005`, `MM-011`, `MM-012`, `AG-004`). |
| 10.4 Tools | `Tool` = `UML::Interface` + `«Tool»` ; il représente une capacité, pas son serveur (`TO-001`, `TO-002`, `TO-004`). |
| 10.5 MCP | `MCPServer` est un composant technologique optionnel qui fournit des Tools (`MCP-001` à `MCP-003`). |
| 10.6 Memory | `Memory` et `KnowledgeBase` sont des rôles distincts (`ME-005`, `KB-004`) ; le mécanisme de stockage est `DataStore` (`DS-002`). |
| 10.7 Human in the Loop | Pattern `Human Approval` (`HA-001` à `HA-003`) avec `Actor «Human»` (`HU-001`). |
| 10.8 Niveau de détail | Aucun niveau formel ; les vues UML fournissent le niveau de détail (`10-metamodele` §14). |

---

## 11. Validation d'un modèle Knowhere

Un modèle Knowhere est vérifié automatiquement par les règles de validation définies dans les spécifications (identifiants `*-V*`) et implémentées par l'extension StarUML, dans la mesure où elles sont automatisables. Les règles non automatisées sont listées comme limitations connues.

Les validations couvrent notamment :

- propriétés obligatoires manquantes ;
- relation interdite entre deux types ;
- cardinalité incorrecte ;
- élément orphelin ;
- incohérence de configuration ;
- référence à un type inconnu ;
- violation d'une contrainte du langage.

La validation doit être dérivée autant que possible de la spécification plutôt que dupliquée manuellement dans plusieurs outils.

### KH-V001 — Intégrité des références

Toute référence d'un fichier `.mdj` (`{"$ref": id}`) DOIT désigner un élément présent dans ce même fichier. Une référence non résolue est une **erreur**. Un modèle qui en contient NE DOIT PAS être consommé tel quel par une IA d'implémentation.

StarUML ne produit pas de telles références : la suppression d'un élément vide les références vers lui. Au chargement, StarUML abandonne silencieusement une référence non résolue. Cette règle protège donc avant tout un `.mdj` modifié hors de StarUML, par exemple par une fusion de fichiers ou une modification faite par une IA. Elle s'applique au fichier lui-même, avant son ouverture dans StarUML ou sa consommation.

---

## 12. Export et consommation par une IA

Le fichier `.mdj` est la représentation machine échangée d'un modèle Knowhere (`10-metamodele` §18). Il permet à une IA de :

1. identifier tous les éléments ;
2. connaître leur type ;
3. lire leurs propriétés ;
4. reconstruire leurs relations ;
5. comprendre les contraintes ;
6. vérifier la conformité ;
7. transformer l'architecture en exigences d'implémentation.

Aucun format d'export dédié supplémentaire n'est défini. Conformément à KISS, un tel export ne sera introduit que si le `.mdj` s'avère insuffisant (`10-metamodele` §18.4).

Un éventuel format d'export ne doit pas être confondu avec la Source of Truth de la définition du langage.

---

## 13. Documentation graphique

Les diagrammes destinés :

- au site ;
- au README ;
- aux explications conceptuelles ;

doivent privilégier **Diagram Design**.

Les diagrammes graphiques sont des illustrations de la spécification.

Ils ne constituent jamais une source sémantique indépendante.

Un diagramme ne doit pas introduire un concept absent de `/specs` sans que ce concept soit explicitement présenté comme une proposition.

---

## 14. Versionnement

Knowhere doit disposer d'un versionnement explicite.

Knowhere distingue :

- version du langage ;
- version de l'extension StarUML ;
- version de la documentation.

Une version du langage devient importante dès que des modèles existants doivent rester interprétables après évolution de la spécification.

### 14.1 Version du langage et version des outils

La **version du langage Knowhere** identifie le contrat sémantique défini par `/specs` auquel un modèle se conforme.

Elle est distincte :

- de la version de l'extension StarUML, qui identifie un outillage ;
- de la version de StarUML ;
- de la version individuelle de chaque document de `/specs`.

Elle suit le format de version sémantique (`MAJEUR.MINEUR.CORRECTIF`, avec un suffixe de pré-version éventuel).

Version courante du langage :

```text
0.1.0-alpha.2
```

La version `0.1.0-alpha.2` ajoute [PR-004](30-artifacts/prompt.md). Les règles de `0.1.0-alpha` restent applicables aux autres concepts. Le lecteur prend en charge les deux versions. Un contrat d’entrée Prompt actif exige `0.1.0-alpha.2`, même lorsque son contrat est vide. Un modèle historique garde son profil déclaré. Son auteur peut déclarer explicitement la nouvelle version après revue et validation.

### 14.2 Déclaration par le modèle

Un modèle Knowhere déclare la version du langage à laquelle il se conforme **une seule fois**, dans le profil UML `Knowhere` qu'il contient.

L'encodage exact est documenté dans le manuel destiné aux IA.

La version NE DOIT PAS être déduite :

- des stéréotypes ou propriétés présents ;
- du nom de fichier ;
- de l'état du dépôt ;
- de la version de l'outil qui a enregistré le modèle.

Un modèle sans version déclarée est un modèle **non versionné**, antérieur à la version alpha.

Une IA d'implémentation DOIT signaler un modèle non versionné ou déclarant une version différente de celle qu'elle sait interpréter.

Elle NE DOIT PAS supposer silencieusement la conformité.

Un outil NE DOIT PAS ajouter ou modifier la version déclarée d'un modèle existant sans action explicite de son auteur.

### 14.3 Validation

#### VR-V001 — Modèle non versionné

Un profil Knowhere sans déclaration de version valide et non ambiguë produit un **avertissement**. La déclaration prend la forme d’un unique Tag `languageVersion` de type chaîne.

#### VR-V002 — Version inconnue de l'outil

Une version de langage déclarée hors de l’ensemble des versions prises en charge produit un **avertissement**. La qualification exige un profil Knowhere unique, une version prise en charge et un lecteur capable d’interpréter les obligations du modèle. Consulter les diagnostics et le résultat explicite de qualification de l’inspecteur. Un statut de sortie nul en mode inspection ordinaire ne suffit pas.

### 14.4 Décisions

#### VR-001 — Un modèle déclare sa version de langage dans le profil Knowhere

**Statut : APPROUVÉ** — mécanisme demandé par les Gardiens (étape de durcissement alpha, 2026-10-08) ; contrat public soumis à confirmation lors de la décision de publication

#### VR-002 — Version du langage et version de l'extension sont distinctes

**Statut : APPROUVÉ** (étape de durcissement alpha, 2026-10-08)

#### VR-003 — Valeur de la première version alpha : `0.1.0-alpha`

**Statut : PROPOSÉ** — valeur provisoire, à confirmer par les Gardiens avant toute publication

**Version suivante approuvée par PBA.** `0.1.0-alpha.2` identifie PR-004. La coexistence avec `0.1.0-alpha` repose sur la lecture des deux versions et une déclaration explicite pour les modèles adoptant PR-004. Aucune migration automatique n’est appliquée.

---

## 15. Gouvernance des modifications

Une modification de la spécification peut être :

### Correction éditoriale

Exemple :

- orthographe ;
- reformulation sans changement de sens.

Elle ne modifie pas le langage.

### Clarification sémantique

Elle précise une règle sans intention de modifier son comportement.

Elle doit néanmoins être relue pour vérifier qu'elle ne crée pas involontairement un changement normatif.

### Évolution sémantique

Exemples :

- nouveau composant ;
- nouvelle relation ;
- nouvelle propriété ;
- changement de cardinalité ;
- changement du sens d'un concept ;
- suppression d'un concept.

Une évolution sémantique nécessite une décision explicite des Gardiens avant implémentation.

---

## 16. Critères de qualité

Une spécification Knowhere est considérée comme de bonne qualité si :

- un humain comprend ce que représente chaque concept ;
- une IA peut l'interpréter sans devoir deviner sa signification ;
- deux concepts ne se recouvrent pas inutilement ;
- les relations ont une sémantique précise ;
- les propriétés ont une signification claire ;
- la représentation UML est justifiée ;
- les exemples correspondent aux règles ;
- la Toolbox StarUML peut être dérivée de la spécification ;
- les règles peuvent progressivement être validées automatiquement ;
- la spécification reste suffisamment simple pour être utilisée.

---

## 17. Non-objectifs actuels

La première version de Knowhere n'a pas pour objectif de :

- remplacer UML ;
- modéliser tout le cycle de vie logiciel ;
- devenir un orchestrateur d'agents ;
- exécuter directement les architectures dessinées ;
- remplacer les fichiers de configuration des frameworks ;
- représenter chaque paramètre possible de chaque fournisseur ;
- couvrir tous les produits IA existants ;
- générer automatiquement tout le code d'une solution.

Ces possibilités pourront être réévaluées ultérieurement.

---

## 18. État

Le noyau du langage est spécifié pour la version alpha (§14) : structure, interactions, workflows, machines à états et déploiement.

Les spécifications détaillées résident dans les dossiers listés au §5.

Il est implémenté par l'extension StarUML. Les limitations connues et reportées sont listées dans la documentation du dépôt (`docs/en/limitations.md`, `docs/fr/limitations.md`).

---

# Annexes

## A. Décisions déjà actées

Les décisions suivantes sont considérées comme acquises à ce stade :

- le projet s'appelle **Knowhere** ;
- StarUML est l'outil de modélisation principal ;
- Knowhere sera fourni sous forme d'extension StarUML ;
- la Source of Truth réside dans `/specs` ;
- le site humain utilise **Astro + Starlight** ;
- le site est statique ;
- un README GitHub synthétique sera maintenu ;
- un manuel spécifique destiné aux IA sera maintenu ;
- **Diagram Design** est le mécanisme graphique privilégié pour les illustrations documentaires ;
- Mermaid n'est pas le mécanisme graphique par défaut ;
- une modification sémantique nécessite une validation explicite des Gardiens avant implémentation.

## B. Points explicitement non figés

Les sujets suivants restent ouverts :

- catalogue définitif des composants ;
- catalogue définitif des relations ;
- structure définitive des fichiers `/specs` ;
- format d'export dédié éventuel ;
- niveaux de modélisation ;
- mécanisme de migration entre versions du langage ;
- éventuelle génération automatique de la documentation ou de la Toolbox à partir de `/specs`.


## C. Environnement de développement actuel

Le code source canonique de l'extension StarUML réside dans le dépôt Knowhere :

```text
staruml-extension/
```

En développement, le répertoire de chargement des extensions StarUML :

```text
~/.config/StarUML/extensions/user/ai-architecture
```

est un lien symbolique vers ce dossier. Il s'agit uniquement d'un emplacement de chargement local.

Ces chemins décrivent l'environnement de développement actuel.

Ils ne font pas partie de la sémantique du langage Knowhere et ne constituent pas une exigence portable pour les futurs environnements de développement ou d'installation.

---

**Fin du document v0.3**



