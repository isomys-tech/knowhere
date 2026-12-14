# Knowhere — Artifact Prompt

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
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

---

## 7. Décisions

### PR-001 — Prompt = UML Artifact + «Prompt»

**Statut : APPROUVÉ**

### PR-002 — L'intention est obligatoire, le texte final ne l'est pas

**Statut : APPROUVÉ**

### PR-003 — Un Prompt n'est modélisé que s'il apporte une valeur architecturale

**Statut : APPROUVÉ**

---

**Fin du document v0.1**
