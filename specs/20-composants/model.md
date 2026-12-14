# Knowhere — Composant Model

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.2  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `20-composants/agent` v0.2  
**Identifiant du concept :** `model`

---

## 1. Définition normative

Un **Model** représente une capacité d'intelligence artificielle utilisable par un ou plusieurs composants du système.

Un Model peut être décrit de manière :

- **abstraite**, en exprimant les capacités ou qualités attendues ;
- **concrète**, en imposant un fournisseur ou une référence de modèle précise.

Le Model ne représente pas l'Agent qui l'utilise.

Le Model fournit une capacité ; l'Agent utilise cette capacité dans le cadre de sa mission.

---

## 2. Mapping UML

Mapping :

```text
UML::Component + «Model»
```

Justification :

- le Model est traité au niveau architectural comme une capacité logicielle consommable ;
- il peut être partagé entre plusieurs Agents ;
- il peut être fourni localement ou par un service externe ;
- son artefact physique ou son déploiement peuvent être représentés séparément lorsque nécessaire.

Le choix de `Component` ne signifie pas qu'un Model doit être physiquement déployé comme un service distinct.

**Décision approuvée (`MO-001`) : `Model` étend `UML::Component`.**

---

## 3. Propriétés

### 3.1 `capabilities`

**Type sémantique :**

```text
set<Capability>
```

**Statut :** optionnel  
**Valeur par défaut :** aucune

`capabilities` décrit, de manière normalisée, les capacités que le Model doit fournir.

Plusieurs valeurs peuvent être sélectionnées simultanément.

Vocabulaire initial :

```text
text
vision
audio
reasoning
structured-output
tool-calling
embedding
image-generation
video-generation
```

#### `text`

Le Model peut traiter et produire du texte dans le cadre d'une interaction agentique.

#### `vision`

Le Model peut analyser du contenu visuel fourni en entrée.

#### `audio`

Le Model dispose de capacités audio pertinentes pour le système.

#### `reasoning`

Le Model doit être adapté à des tâches nécessitant un raisonnement ou une décomposition non triviale.

#### `structured-output`

Le Model doit pouvoir produire de manière fiable une sortie structurée conforme à un format ou un schéma attendu.

#### `tool-calling`

Le Model doit permettre ou supporter un mécanisme structuré d'appel d'outils ou de fonctions.

#### `embedding`

Le Model doit pouvoir produire des représentations vectorielles destinées notamment à la similarité ou à la recherche sémantique.

#### `image-generation`

Le Model doit pouvoir générer des images.

#### `video-generation`

Le Model doit pouvoir générer des vidéos.

Cette liste constitue le vocabulaire normalisé initial.

De nouvelles capacités ne doivent être ajoutées que lorsqu'elles sont :

- architecturalement utiles ;
- suffisamment stables ;
- suffisamment distinctes des capacités existantes.

L'absence de `capabilities` laisse le choix à l'IA d'implémentation.

### 3.2 Représentation StarUML de `capabilities`

StarUML supporte nativement les Tags `enum`, mais un Tag enum natif contient une valeur choisie parmi ses options.

`capabilities` étant multivalué, Knowhere ne doit pas le réduire artificiellement à une seule valeur.

La représentation StarUML devra donc préserver la sémantique suivante :

```text
capabilities = { text, vision, reasoning, ... }
```

L'extension Knowhere DEVRAIT proposer à l'utilisateur un mécanisme simple de sélection multiple.

Le mécanisme de persistance exact dans le `.mdj` est une décision d'implémentation de l'extension, mais il doit rester :

- déterministe ;
- validable ;
- lisible par une IA ;
- sans ambiguïté sur les valeurs sélectionnées.

### 3.3 `requirements`

**Type :** `string`  
**Statut :** optionnel

Décrit les exigences qui ne sont pas couvertes par le vocabulaire normalisé de `capabilities`.

Exemples :

```text
Doit pouvoir traiter des documents particulièrement longs.
```

```text
Doit fonctionner localement sans transfert de données vers un service externe.
```

`requirements` complète `capabilities` ; il ne doit pas servir à contourner inutilement une capacité déjà normalisée.

### 3.4 `provider`

**Type :** `string`  
**Statut :** optionnel  
**Valeur par défaut :** aucune

Permet d'imposer ou documenter un fournisseur lorsque ce choix fait réellement partie de l'architecture.

Exemples :

```text
OpenAI
Anthropic
Google
Local
```

Si `provider` est absent, l'IA d'implémentation reste libre de choisir le fournisseur.

### 3.5 `modelId`

**Type :** `string`  
**Statut :** optionnel  
**Valeur par défaut :** aucune

Permet d'imposer ou documenter une référence de modèle précise.

Exemples :

```text
GPT-5.6
Claude Sonnet
Gemini
```

Si `modelId` est absent, l'IA d'implémentation peut sélectionner un modèle compatible avec les autres exigences.

`modelId` est une contrainte d'implémentation volontaire lorsqu'il est renseigné.

---

## 4. Intention avant implémentation

Le modèle suivant :

```text
«Model»
ReasoningModel

capabilities = { text, reasoning }
```

laisse à l'IA d'implémentation le choix de la technologie.

Le modèle suivant :

```text
«Model»
CorporateModel

provider = OpenAI
modelId = GPT-5.6
```

impose volontairement un choix technologique.

Les deux formes sont valides.

Knowhere ne doit pas obliger l'architecte à choisir un fournisseur ou une référence de modèle.

---

## 5. Relations

Un Model peut notamment être :

- utilisé par un Agent ;
- partagé par plusieurs Agents ;
- relié à un environnement ou une infrastructure de déploiement ;
- dépendant d'un système externe lorsqu'il est consommé comme service.

La relation exacte avec `Agent` doit réutiliser UML autant que possible.

Aucune relation Knowhere spécifique n'est définie ici.

---

## 6. Instances

Le concept `Model` décrit par défaut un type ou une capacité architecturale.

Une instance ou un endpoint concret n'est représenté que lorsque cela apporte une information utile, par exemple :

- plusieurs endpoints ;
- plusieurs régions ;
- haute disponibilité ;
- séparation production/test ;
- contraintes de déploiement.

---

## 7. Validation

### MO-V001 — Métaclasse

`«Model»` s'applique à `UML::Component`.

### MO-V002 — Nom

Le Component doit avoir un nom non vide.

### MO-V003 — Liberté par omission

`capabilities`, `requirements`, `provider` et `modelId` sont optionnels.

### MO-V004 — Capabilities

Lorsque `capabilities` est défini, toutes les valeurs doivent appartenir au vocabulaire normalisé.

Plusieurs capacités peuvent être sélectionnées simultanément.

### MO-V005 — Cohérence

Si `modelId` est imposé, il doit être compatible avec les capacités et contraintes explicites du modèle et du système.

---

## 8. Décisions

### MO-001 — Model = UML Component + «Model»

**Statut : APPROUVÉ**

### MO-002 — Le Model peut rester abstrait

Un Model n'a pas besoin d'imposer un fournisseur ou une référence précise.

**Statut : APPROUVÉ**

### MO-003 — Les capacités du Model sont normalisées et multivaluées

`capabilities` est un ensemble de valeurs normalisées.

Un Model peut posséder plusieurs capacités simultanément.

**Statut : APPROUVÉ**

### MO-004 — `requirements` complète le vocabulaire normalisé

Les exigences non couvertes par `capabilities` peuvent être exprimées en langage naturel.

**Statut : APPROUVÉ**

### MO-005 — `provider` et `modelId` sont des contraintes optionnelles

**Statut : APPROUVÉ**

---

## 9. Question résolue

### Q-MO-001 — Faut-il normaliser les capacités ?

Décision :

**Oui.**

Les capacités sont normalisées et plusieurs capacités peuvent être sélectionnées simultanément.

Le vocabulaire initial est défini dans `capabilities`.

**Statut : RÉSOLU.**

---

**Fin du document v0.2**
