# Knowhere — Contraintes

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `35-regles/policy` v0.1  
**Objet :** Définir comment Knowhere exprime les exigences normatives qui doivent être respectées par l'implémentation.

---

## 1. Principe

Une **contrainte** est une exigence qui ne peut pas être ignorée par l'IA d'implémentation.

Knowhere réutilise :

```text
UML::Constraint
```

pour porter ces exigences.

Une contrainte n'est pas :

- une préférence ;
- une suggestion ;
- un comportement souhaitable ;
- une valeur de configuration choisie librement.

---

## 2. Constraint et Policy

Knowhere distingue deux usages.

### 2.1 Constraint UML simple

Une Constraint UML simple est adaptée à une exigence :

- locale ;
- spécifique au projet ;
- peu susceptible d'être réutilisée comme règle nommée.

Exemple :

```text
{Le temps de réponse de cette interaction DOIT rester inférieur à 3 secondes.}
```

### 2.2 `«Policy»`

Une `Policy` est :

```text
UML::Constraint + «Policy»
```

Elle est adaptée lorsque la règle possède une identité architecturale utile :

- règle de sécurité ;
- règle de conformité ;
- politique de données ;
- règle métier transversale ;
- règle réutilisée par plusieurs éléments.

Exemple :

```text
«Policy»
NoExternalPII

specification:
Les données personnelles NE DOIVENT PAS être transmises à un service externe.
```

La différence repose sur l'utilité architecturale de nommer et réutiliser la règle, pas sur son niveau de sévérité.

Une Constraint et une Policy sont toutes deux normatives.

---

## 3. `specification`

Knowhere réutilise :

```text
Constraint.specification
```

pour exprimer la règle.

Aucune propriété Knowhere `rule` ou `constraintText` ne doit dupliquer cette information.

La specification peut être exprimée en langage naturel.

L'IA d'implémentation est un consommateur prévu de ce texte.

---

## 4. Langage normatif

Les contraintes devraient utiliser un vocabulaire non ambigu.

En français :

```text
DOIT
NE DOIT PAS
```

En anglais :

```text
MUST
MUST NOT
```

Les termes suivants expriment plutôt une préférence ou un objectif :

```text
DEVRAIT
SHOULD
préférer
si possible
```

Ils ne devraient pas être utilisés dans une Constraint dure sauf si cette nuance est réellement voulue.

---

## 5. Contrainte versus préférence

Exemple de préférence :

```text
behavior:
L'Agent devrait privilégier des réponses concises.
```

Exemple de contrainte :

```text
{La réponse NE DOIT PAS contenir de données personnelles.}
```

Knowhere ne doit pas transformer toutes les préférences en Constraints.

Cela rendrait le modèle inutilement rigide et détruirait la liberté d'implémentation.

---

## 6. Scope

Une Constraint doit être rattachée aussi précisément que nécessaire aux éléments qu'elle contraint.

Knowhere réutilise le mécanisme UML de constrained elements.

Une Constraint peut s'appliquer notamment à :

- un Agent ;
- un Model ;
- un Tool ;
- un Component ;
- un Artifact ;
- un Runtime ;
- une relation ;
- une Activity ;
- un Package ;
- un Environment.

Knowhere ne crée pas de propriété `scope` si le lien UML permet déjà d'identifier les éléments concernés.

### 6.1 Résolution déterministe du scope (`CO-010`)

Le scope d'une Constraint ou d'une Policy est déterminé ainsi :

1. si `constrainedElements` est non vide, il constitue le scope explicite canonique ;
2. si `constrainedElements` est vide, l'élément propriétaire de la Constraint PEUT servir de scope de repli, à condition qu'il représente un périmètre significatif du modèle ;
3. si le propriétaire ne représente pas un périmètre significatif (par exemple la racine du projet StarUML, qui n'est pas un élément du modèle), le scope est indéfini et DOIT être signalé par la validation (`CO-V004`).

Un outil de modélisation qui crée une Policy depuis le contexte d'un élément DEVRAIT renseigner `constrainedElements` avec cet élément, afin que le scope soit explicite.

---

## 7. Contraintes globales

Une règle globale peut être attachée à l'élément représentant le périmètre concerné, par exemple :

- Package système ;
- Environment ;
- Package métier ;
- autre conteneur pertinent.

Règle Knowhere (`CO-009`) :

> lorsqu'une Constraint ou Policy contraint explicitement un Package ou un Environment, elle s'applique au comportement du périmètre représenté par cet élément et doit être prise en compte par l'IA d'implémentation pour les éléments contenus lorsque la règle leur est applicable.

Cette règle évite d'attacher manuellement la même Policy à des dizaines d'éléments.

Elle ne doit pas être utilisée pour masquer un scope ambigu.

---

## 8. `category`

Propriété de `«Policy»` :

```text
category : enum
```

Statut :

```text
optionnel
```

Valeurs initiales :

```text
security
privacy
safety
compliance
data
performance
availability
cost
business
other
```

Cette propriété facilite :

- la lecture ;
- le filtrage ;
- l'analyse automatique ;
- la génération d'un cahier des charges ;
- l'organisation des validations.

Aucune valeur par défaut n'est imposée.

Une Constraint UML simple n'a pas besoin de recevoir ce Tag.

---

## 9. `verification`

Propriété de `«Policy»` :

```text
verification : string
```

Statut :

```text
optionnel
```

Décrit comment la conformité peut être vérifiée lorsque cette information est utile.

Exemple :

```text
Policy:
ResponseLatency

specification:
95 % des réponses DOIVENT être produites en moins de 3 secondes.

verification:
Mesurer le p95 sur un jeu de 1 000 requêtes représentatives.
```

`verification` décrit un critère ou une stratégie de vérification.

Il ne doit pas imposer inutilement l'outil de test.

---

## 10. Contraintes technologiques

Une contrainte peut volontairement imposer une technologie.

Exemple :

```text
{Le Model DOIT être exécuté on-premise.}
```

ou :

```text
{Le système DOIT utiliser le fournisseur X.}
```

Ces contraintes sont valides si elles représentent réellement une décision architecturale.

Knowhere ne les transforme pas en simples préférences au nom de l'indépendance technologique.

---

## 11. Contraintes quantitatives

Les contraintes quantitatives doivent être exprimées avec suffisamment de précision pour être vérifiables.

Mauvais :

```text
Le système DOIT être rapide.
```

Meilleur :

```text
95 % des réponses DOIVENT être produites en moins de 3 secondes dans les conditions de charge définies.
```

Knowhere n'impose pas un DSL mathématique dans la première version.

Le langage naturel précis reste autorisé.

---

## 12. Contraintes sur relations

Une Constraint peut porter sur une relation lorsque l'exigence concerne la relation elle-même.

Exemple :

```text
Agent ──«uses»──> External Model
        {Aucune donnée personnelle NE DOIT transiter sur cette dépendance.}
```

Knowhere doit préserver la possibilité d'ajouter une Constraint à une relation UML.

---

## 13. Conflits

Si deux contraintes semblent incompatibles, l'IA d'implémentation :

1. NE DOIT PAS choisir silencieusement laquelle ignorer ;
2. DOIT signaler le conflit ;
3. DOIT identifier les éléments et règles concernés ;
4. PEUT proposer des solutions ou arbitrages ;
5. DOIT attendre une décision lorsque le conflit empêche une implémentation conforme.

---

## 14. Ambiguïté

Si une Constraint est trop ambiguë pour être mise en œuvre de manière fiable, l'IA d'implémentation doit :

- signaler l'ambiguïté ;
- expliquer ce qui manque ;
- demander une clarification lorsque nécessaire.

Elle ne doit pas inventer silencieusement une exigence plus précise que celle exprimée.

---

## 15. Contraintes et Guardrails

Une Policy peut être respectée :

- par conception ;
- par un Guardrail ;
- par un contrôle d'accès ;
- par un choix de Runtime ;
- par un Tool ;
- par un processus humain ;
- par plusieurs mécanismes combinés.

La présence d'une Policy n'impose donc pas automatiquement un Guardrail.

Lorsqu'un Guardrail est explicitement responsable de la Policy :

```text
Guardrail ──«enforces»──> Policy
```

peut être utilisé.

---

## 16. Contraintes et IA d'implémentation

L'IA qui construit le système à partir du modèle :

- DOIT respecter toutes les Constraints applicables ;
- DOIT respecter toutes les Policies applicables ;
- DOIT vérifier la cohérence entre contraintes et choix d'implémentation ;
- DEVRAIT utiliser `verification` lorsqu'il est fourni ;
- DOIT signaler les contraintes impossibles à satisfaire ;
- DOIT signaler les conflits ou ambiguïtés bloquants.

---

## 17. Validation

### CO-V001 — Specification

Toute Constraint doit avoir une `specification` non vide.

### CO-V002 — Policy name

Toute `«Policy»` doit avoir un nom non vide.

### CO-V003 — Policy category

Si `category` est définie, sa valeur doit appartenir au vocabulaire autorisé.

### CO-V004 — Scope

Une Constraint doit avoir au moins un élément contraint (`constrainedElements`) ou, à défaut, être possédée par un élément du modèle représentant un périmètre significatif (§6.1, `CO-010`). Une Constraint sans élément contraint possédée par la racine du projet a un scope indéfini et doit être signalée comme erreur.

### CO-V005 — Conflit

Un conflit détectable entre contraintes doit produire au minimum un avertissement de validation.

---

## 18. Décisions

### CO-001 — Les contraintes réutilisent UML::Constraint

**Statut : APPROUVÉ**

### CO-002 — Une Policy est une Constraint réutilisable ou architecturale

**Statut : APPROUVÉ**

### CO-003 — `Constraint.specification` porte la règle

**Statut : APPROUVÉ**

### CO-004 — Les contraintes dures utilisent un langage normatif clair

**Statut : APPROUVÉ**

### CO-005 — Le scope utilise les constrained elements UML

**Statut : APPROUVÉ**

### CO-006 — Une Policy peut avoir une `category` optionnelle

**Statut : APPROUVÉ**

### CO-007 — Une Policy peut avoir un `verification` optionnel

**Statut : APPROUVÉ**

### CO-008 — Les conflits ne sont jamais résolus silencieusement par l'IA

**Statut : APPROUVÉ**

### CO-009 — Une contrainte de Package/Environment peut s'appliquer au périmètre contenu

**Statut : APPROUVÉ**

### CO-010 — `constrainedElements` est le scope canonique ; le propriétaire sert de repli

**Statut : APPROUVÉ** (décision des Gardiens SB-2, confirmée le 2026-10-09)

`constrainedElements` est le scope explicite canonique. S'il est vide, le propriétaire PEUT servir de repli, sauf s'il ne représente pas un périmètre significatif. Une Policy créée depuis le contexte d'un élément reçoit `constrainedElements = [élément]`.

---

## 19. Questions ouvertes

### Q-CO-001 — Faut-il un identifiant métier séparé du nom UML ?

Exemple :

```text
SEC-001
DATA-003
PERF-002
```

Recommandation initiale :

**Pas dans le cœur de la v1.**

Le nom UML fournit déjà une identité.

Un mécanisme d'identification externe pourra être ajouté lorsque la génération de cahiers des charges ou la traçabilité contractuelle le justifiera.

### Q-CO-002 — Faut-il structurer davantage les contraintes quantitatives ?

Recommandation initiale :

**Non pour la v1.**

Commencer avec une `specification` précise et `verification`.

Introduire un DSL ou des champs structurés uniquement si l'expérience montre un besoin réel.

---

**Fin du document v0.1**
