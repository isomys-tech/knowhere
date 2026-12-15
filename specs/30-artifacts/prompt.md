# Knowhere — Artifact Prompt

**Statut :** Alpha — PR-004 approuvée par PBA pour Knowhere `0.1.0-alpha.2`.\
**Version :** 0.2\
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `20-composants/agent` v0.2  
**Identifiant du concept :** `prompt`

---

## 1. Définition normative

Un **Prompt** représente un artefact d'instructions destiné à influencer le comportement d'un Model ou d'un Agent.

Knowhere ne doit pas obliger l'architecte à écrire les prompts d'implémentation.

Le concept `Prompt` devient utile lorsque le prompt lui-même constitue un artefact architectural identifiable :

- réutilisable ;
- versionné ;
- imposé ;
- auditable ;
- partagé entre plusieurs éléments.

---

## 2. Mapping UML

Mapping :

```text
UML::Artifact + «Prompt»
```

Justification :

- un Prompt est un artefact informationnel ;
- il peut être versionné indépendamment ;
- il peut être déployé ou fourni avec une implémentation ;
- il n'est pas un composant runtime autonome.

---

## 3. Propriétés

### 3.1 `intent`

**Type :** `string`  
**Statut :** obligatoire

Décrit le rôle du Prompt.

Exemple :

```text
Définir les règles de rédaction et le ton utilisé par l'Agent de communication.
```

### 3.2 `declaresInputs`

**Type :** booléen facultatif. En StarUML, l'instance porte au plus un Tag nommé `declaresInputs`, de `kind: "boolean"`. Le Tag appartient à l'instance du Prompt. Sa valeur est le champ natif `checked`, dont la valeur par défaut est `false`.

| Valeur | Signification |
| --- | --- |
| Absent ou `false` | Knowhere n'impose aucun contrat d'entrée. Les attributs UML existants gardent leur sens UML. |
| `true`, sans attribut | Contrat explicitement vide, valide. |
| `true`, avec attributs | Les `UML::Property` directement possédées par l'Artifact sont les paramètres d'entrée. StarUML les persiste comme `UMLAttribute` dans `attributes`. |

Chaque entrée a un nom sensible à la casse, unique dans le Prompt et conforme à `[A-Za-z_][A-Za-z0-9_]*`. Elle référence un type primitif UML `String`, `Integer` ou `Boolean` du modèle. La multiplicité `1` est obligatoire. La multiplicité `0..1` permet d'omettre l'entrée. La multiplicité UML implicite ou `1..1` équivaut à `1`. Une valeur fournie respecte le type déclaré.

Le contrat se lit dans le modèle, indépendamment de la visibilité du compartiment des attributs. Pour un modèle existant, l'activation doit résulter d'une décision explicite de l'auteur. À l'activation, celui-ci vérifie les attributs déjà possédés. Désactiver le contrat conserve ces attributs.

---

## 4. Contenu exact du Prompt

Le texte final d'un Prompt n'a pas besoin d'être stocké dans un Tag Knowhere.

Il peut être :

- laissé à l'IA d'implémentation ;
- documenté dans l'Artifact ;
- relié à un fichier ;
- imposé par le projet lorsque son texte exact constitue une exigence.

Knowhere distingue donc :

```text
intent du Prompt
```

de :

```text
contenu final du Prompt
```

Lorsque le texte exact est fourni, Jinja peut exprimer les variables, par exemple `{{ taskId }}` ou `{% if diff is defined %}`. L'IA d'implémentation peut choisir une matérialisation compatible avec le langage et les contraintes du projet. L'obligation de respecter le contrat d'entrée s'applique indépendamment de la présence du texte.

---

## 5. Relations

Un Prompt peut être utilisé par :

- un Agent ;
- un Model ;
- un workflow ou un composant d'implémentation.

Les relations UML existantes doivent être privilégiées.

---

## 6. Validation

### PR-V001 — Métaclasse

`«Prompt»` s'applique à `UML::Artifact`.

### PR-V002 — Intent

`intent` doit être défini et non vide.

### PR-V003 — Marqueur du contrat

Lorsqu'il est déclaré sur le Prompt, `declaresInputs` est un unique Tag booléen natif. Dans un profil historique `0.1.0-alpha`, un Tag UML homonyme qui ne constitue pas un opt-in booléen natif explicite conserve son rôle de métadonnée UML.

### PR-V004 — Entrées déclarées

Lorsque le contrat est actif, vérifier la possession directe des attributs, leurs identifiants, les noms et leur unicité, la résolution et la nature des types, et les multiplicités. Un contrat actif vide est valide.

### PR-V005 — Version du contrat

Un contrat actif (`declaresInputs: true`, avec ou sans attributs) exige la version `0.1.0-alpha.2`. Toute autre version ou absence de version déclenche une erreur. Les Prompts historiques sans contrat actif conservent leur interprétation.

---

## 7. Décisions

### PR-001 — Prompt = UML Artifact + «Prompt»

**Statut : APPROUVÉ**

### PR-002 — L'intention est obligatoire, le texte final ne l'est pas

**Statut : APPROUVÉ**

### PR-003 — Un Prompt n'est modélisé que s'il apporte une valeur architecturale

**Statut : APPROUVÉ**

### PR-004 — Le contrat d'entrée du Prompt est explicite et facultatif

**Statut : APPROUVÉ** — décision PBA PL4. La version `0.1.0-alpha.2` identifie PR-004 sur le profil du modèle. Les consommateurs antérieurs à PL4 peuvent ouvrir ou lire le modèle sans restituer le contrat d'entrée. Pour transmettre un contrat explicite, vérifier que les outils et le manuel employés prennent en charge PR-004.

---

**Fin du document v0.2**
