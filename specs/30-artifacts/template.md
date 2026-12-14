# Knowhere — Artifact Template

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `30-artifacts/prompt` v0.1 ; `45-mappings-uml/workflow` v0.6  
**Identifiant du concept :** `template`

---

## 1. Définition normative

Un **Template** représente le **contrat de sortie** d'un livrable : la structure que doit avoir le résultat produit par une étape d'un workflow.

Un Template n'est pas un Prompt :

- un `«Prompt»` influence le **comportement** d'un Model ou d'un Agent (comment travailler) ;
- un `«Template»` décrit la **forme du livrable** attendu (ce qui doit être produit).

Le concept `Template` est utile lorsqu'un livrable doit être standardisé : produit à plusieurs reprises, relu, comparé ou consommé par une autre étape.

Le terme désigne ici un gabarit de livrable. Il ne doit pas être confondu avec les éléments paramétrés d'UML (`TemplateableElement`, `TemplateParameter`), que Knowhere n'utilise pas.

---

## 2. Mapping UML

Mapping :

```text
UML::Artifact + «Template»
```

Justification :

- un Template est un artefact informationnel, comme un Prompt (`PR-001`) ;
- il peut être versionné et réutilisé indépendamment des étapes qui l'utilisent ;
- il n'est pas un composant d'exécution.

---

## 3. Contenu : `documentation`

**Type :** `string` (attribut UML natif `documentation` de l'Artifact)  
**Statut :** obligatoire

Le contenu du Template est porté par la `documentation` de l'Artifact. Il comporte deux sections, introduites par deux lignes de titre **exactes**, dans cet ordre :

1. `## Template` : la structure du livrable, avec des placeholders de la forme `{{nom}}` ;
2. `## Placeholders` : la description de chaque placeholder, c'est-à-dire sa signification, son caractère obligatoire ou facultatif et, éventuellement, ses contraintes.

Exemple :

```text
## Template
# Expression initiale — {{missionName}}
Objectif : {{objective}}
Contraintes : {{constraints}}

## Placeholders
- {{missionName}} (obligatoire) : nom court de la mission
- {{objective}} (obligatoire) : résultat attendu, en 1 à 3 phrases
- {{constraints}} (facultatif) : contraintes connues
```

La section Template peut contenir d'autres titres Markdown, à condition qu'aucun ne soit exactement l'un des deux titres de section.

Knowhere ne définit pas de grammaire des placeholders et ne vérifie pas leur cohérence entre les deux sections.

---

## 4. Utilisation

Un Template est associé à l'étape qui doit le produire par la propriété `outputTemplate` d'une `Action` (`45-mappings-uml/workflow` §5.1, `WF-009`).

Un même Template PEUT être utilisé par plusieurs Actions.

Un Template non utilisé reste valide.

---

## 5. Validation

### TE-V001 — Métaclasse

`«Template»` s'applique à `UML::Artifact`.

### TE-V002 — Nom

Un Template doit avoir un nom non vide.

### TE-V003 — Contenu

La `documentation` doit être définie et non vide. Une `documentation` vide est une **erreur**.

### TE-V004 — Sections

Une `documentation` non vide qui ne contient pas exactement une ligne `## Template` suivie d'exactement une ligne `## Placeholders`, ou dont la section Template est vide, produit un **avertissement**.

---

## 6. Décisions

### TE-001 — Template = UML Artifact + «Template»

**Statut : APPROUVÉ** (décision des Gardiens, 2026-11-19)

### TE-002 — Un Template est un contrat de sortie, pas un Prompt comportemental

**Statut : APPROUVÉ** (décision des Gardiens, 2026-11-19)

### TE-003 — Le contenu est la `documentation`, en deux sections aux titres fixes

Les titres `## Template` et `## Placeholders` permettent à l'IA d'implémentation de retrouver les deux sections sans interprétation. Aucun moteur de validation des placeholders n'est défini.

**Statut : APPROUVÉ** (décision des Gardiens, 2026-11-19)

---

**Fin du document v0.1**
