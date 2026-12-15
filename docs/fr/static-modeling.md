# Modélisation statique avec Knowhere

[English](../en/static-modeling.md) · **Français**

Cette page est la référence humaine de la **vue statique (structurelle)** d'un système agentique dans Knowhere (alpha). Les définitions normatives se trouvent dans [`/specs`](../../specs). Chaque section ci-dessous renvoie à sa source.

La modélisation comportementale est traitée séparément : les scénarios d'interaction linéaires sont décrits dans [Modéliser les interactions](interactions.md). Les workflows sont décrits dans [Modéliser les workflows](workflows.md), et les cycles de vie dans [Modéliser les cycles de vie](state-machines.md).

Pour retrouver rapidement le sens d’un concept ou d’une propriété, consulter le [glossaire](glossary.md).

## Deux principes à garder en tête

**Intention avant implémentation** (`MM-011`). Décrivez ce que le système doit faire et les qualités qu'il doit avoir, pas la manière de le configurer. `creativity = high` est une propriété Knowhere ; `temperature = 0.8` n'en est pas une.

**Liberté par omission** (`MM-014`). Une propriété optionnelle laissée vide n'est ni une erreur ni un « TODO ». Elle signifie que l'implémenteur (humain ou IA) peut choisir. Un Model sans `provider` laisse l'implémenteur en choisir un. Ne définissez une valeur que lorsque vous entendez l'imposer.

Lié aux deux : une **contrainte** (Policy ou Constraint UML) DOIT être respectée, tandis qu'une **préférence** comme `behavior` ou `creativity` DEVRAIT être satisfaite (`MM-013`).

## L'exemple fil rouge

Toutes les sections utilisent l'architecture d'acceptation fournie dans [`examples/acceptance/`](../../examples/acceptance/README.md) :

```text
«Human» Customer
«Agent» SupportAgent            mission = "Answer customer support requests…", creativity = low
   requires «Tool» CRMLookup
   «uses» «Model» ReasoningModel        capabilities = text, reasoning, tool-calling
   «uses» «Memory» ConversationMemory   scope = session, persistence = persistent
   «uses» «KnowledgeBase» ProductDocs   contentScope = "Official product documentation…"
«MCPServer» CRMGateway  provides CRMLookup
ConversationMemory «uses» «DataStore» SupportStore
ProductDocs        «uses» SupportStore
«Guardrail» PIIFilter «enforces» «Policy» NoExternalPII   (constrains SupportAgent)
```

## Éléments

Dans le tableau, les propriétés en **gras** sont obligatoires et toutes les autres sont optionnelles. La colonne UML indique l'élément que StarUML crée pour vous et son stéréotype.

| Élément | UML + stéréotype | Propriétés | À utiliser pour | Spec |
| --- | --- | --- | --- | --- |
| **Agent** | Component `«Agent»` | **`mission`** (texte), `behavior` (texte), `creativity` (`low` / `medium` / `high`) | Une unité logicielle pilotée par l'IA qui poursuit une mission et dispose d'une certaine latitude de décision. Un composant qui se contente d'appeler un prompt fixe n'est pas nécessairement un Agent. | [agent](../../specs/20-composants/agent.md) |
| **Model** | Component `«Model»` | `capabilities` (plusieurs valeurs parmi `text`, `vision`, `audio`, `reasoning`, `structured-output`, `tool-calling`, `embedding`, `image-generation`, `video-generation`), `requirements`, `provider`, `modelId` | Une capacité d'IA. Elle peut rester abstraite (capacités uniquement) ou imposer une technologie (`provider`, `modelId`). | [model](../../specs/20-composants/model.md) |
| **Tool** | Interface `«Tool»` | **`capability`** (texte) | Une capacité invocable (rechercher, lire, écrire, agir). C'est le *contrat*, pas le serveur qui l'implémente. Les opérations détaillées utilisent des opérations UML normales. | [tool](../../specs/20-composants/tool.md) |
| **Memory** | Component `«Memory»` | `scope` (`session` / `agent` / `shared`), `persistence` (`transient` / `persistent`) | Des informations acquises pendant l'exécution qui influencent le comportement futur. | [memory](../../specs/20-composants/memory.md) |
| **Knowledge Base** | Component `«KnowledgeBase»` | **`contentScope`** (texte) | Des connaissances de référence principalement fournies *au* système. | [knowledge-base](../../specs/20-composants/knowledge-base.md) |
| **Data Store** | Component `«DataStore»` | **`dataScope`** (texte) | Un mécanisme de stockage. Une Memory ou une Knowledge Base peut être réalisée par un Data Store. | [data-store](../../specs/20-composants/data-store.md) |
| **MCP Server** | Component `«MCPServer»` | — | À utiliser uniquement lorsque vous voulez imposer ou documenter MCP. Il fournit des Tools. | [mcp-server](../../specs/20-composants/mcp-server.md) |
| **External System** | Component `«ExternalSystem»` | — | Un système hors de la responsabilité de la solution modélisée (ERP, CRM, SaaS…). | [external-system](../../specs/20-composants/external-system.md) |
| **Guardrail** | Component `«Guardrail»` | **`controlObjective`** (texte) | Un composant actif qui vérifie ou fait respecter une règle. N'en créez un que lorsqu'il existe architecturalement ; une règle seule est une Policy. | [guardrail](../../specs/20-composants/guardrail.md) |
| **Router** | Component `«Router»` | **`mission`** (texte) | Un composant de routage réutilisable et identifiable. Pour une décision locale, préférez un Decision Node UML ; pour un routeur IA disposant d'une latitude de décision, préférez un Agent. | [router](../../specs/20-composants/router.md) |
| **Orchestrator** | Component `«Orchestrator»` | **`mission`** (texte) | Un composant d'exécution qui coordonne l'exécution. Une simple séquence d'étapes est une Activity, pas un Orchestrator ; un orchestrateur IA devrait de préférence être un Agent. | [orchestrator](../../specs/20-composants/orchestrator.md) |
| **Human** | Actor `«Human»` | — | Une personne ou un rôle humain. | [human](../../specs/25-acteurs/human.md) |
| **Prompt** | Artifact `«Prompt»` | **`intent`** (texte) | Un prompt qui est lui-même un artefact architectural (réutilisé, versionné, imposé, audité). Son texte final n'est pas requis. | [prompt](../../specs/30-artifacts/prompt.md) |
| **Template** | Artifact `«Template»` | **Documentation** (UML) | La structure attendue d'un livrable (un contrat de sortie, pas un prompt). Rédigez sa Documentation en deux sections : une ligne `## Template` suivie de la structure avec des `{{placeholders}}`, puis une ligne `## Placeholders` suivie de la signification de chaque placeholder, de son caractère obligatoire ou facultatif et de ses éventuelles contraintes. Reliez-le aux Actions qui doivent le produire ([Modéliser les workflows](workflows.md)). | [template](../../specs/30-artifacts/template.md) |
| **Policy** | Constraint `«Policy»` | **`specification`** (la règle, UML), `category` (`security`, `privacy`, `safety`, `compliance`, `data`, `performance`, `availability`, `cost`, `business`, `other`), `verification` (texte) | Une règle normative nommée et réutilisable. | [policy](../../specs/35-regles/policy.md), [constraints](../../specs/65-contraintes/constraints.md) |
| **Runtime** | Node `«Runtime»` | `requirements` (texte) | Un environnement d'exécution logiciel (conteneur, plateforme serverless, runtime de modèle local…). | [runtime](../../specs/40-deploiement/runtime.md) |
| **Environment** | Package `«Environment»` | `kind` (`development`, `test`, `staging`, `production`, `other`) | Un contexte de déploiement regroupant des Runtimes et d'autres éléments déployés. | [environment](../../specs/40-deploiement/environment.md) |

Un External System, un MCP Server ou un Human n'a besoin de rien de plus qu'un nom. Knowhere ne demande pas de propriétés descriptives sans valeur architecturale (`ES-002`, `MCP-004`, `HU-002`).

### Déclarer les entrées d'un Prompt

Sélectionner le Prompt et ouvrir **Tools > Knowhere > Edit Knowhere Properties…**. Activer **Declare Prompt inputs** pour utiliser tous les attributs UML directement possédés comme entrées. Lors de l'activation sur un Prompt existant, relire ses attributs. Utiliser **Add Prompt Parameter…** pour créer une entrée nommée de type UML `String`, `Integer` ou `Boolean`. Choisir `1` pour une entrée obligatoire et `0..1` pour une entrée facultative. Modifier l'attribut dans le Property Editor de StarUML ou le supprimer dans le Model Explorer.

Les nouvelles vues d'un Prompt qui déclare ses entrées affichent le compartiment natif des attributs par défaut. Sur une vue existante, décocher **Suppress Attributes** et activer **Show Multiplicity** dans les réglages de style pour afficher le contrat. Cocher **Suppress Attributes** pour le masquer. Le corps du Prompt est facultatif. Voir le [modèle d'exemple](../../examples/prompt-inputs/README.md).

## Relations

Knowhere réutilise les relations UML et n'ajoute un stéréotype que lorsque UML seul n'est pas assez précis ([relations](../../specs/60-relations/relations.md), [matrice](../../specs/60-relations/relation-matrix.md)).

| Relation | UML | Sens | Usage typique |
| --- | --- | --- | --- |
| **uses** | Dependency `«uses»` | consommateur → fournisseur | Agent → Model / Memory / Knowledge Base / Prompt ; Memory ou Knowledge Base → Data Store ; Guardrail → Model ; Router → Agent / Model ; Orchestrator → Agent |
| **Requires Tool** | Dependency vers le Tool (Required Interface UML) | composant → Tool | Agent / Guardrail / Orchestrator → Tool |
| **Provides Tool** | Interface Realization | fournisseur → Tool | MCP Server / External System → Tool |
| **enforces** | Dependency `«enforces»` | mécanisme → Policy | Guardrail → Policy |

Recommandations :

- Pour utiliser un Tool, préférez **Requires Tool** à `«uses»`. Le validateur émet un avertissement sur un `«uses»` vers un Tool.
- Ne dessinez une relation structurelle que pour une dépendance architecturale stable. Le fait que « l'Agent A appelle l'Agent B » dans un scénario relève de la modélisation comportementale.
- Knowhere n'a pas de `connects-to`, `communicatesWith`, `routesTo`, `orchestrates`, `contains`, `runsOn`, `hasModel`, `hasTool` ou `hasMemory` générique.
- Un Human participe au travers du comportement UML (association de Use Case, interactions), pas au travers d'une relation structurelle Knowhere.
- Le **containment** (appartenance) utilise l'appartenance UML (`relations` §10). Par exemple, placez un Runtime à l'intérieur d'un Environment dans le Model Explorer.
- Le **déploiement** utilise un Deployment UML de l'élément vers un `«Runtime»` : voir [Modéliser le déploiement](deployment.md).

## Contraintes et Policies

- Une **Policy** est une Constraint UML stéréotypée `«Policy»`. Sa règle est la **specification** de la Constraint. Rédigez-la avec MUST / MUST NOT (ou DOIT / NE DOIT PAS), par exemple : « Les données personnelles NE DOIVENT PAS être transmises à un service extérieur à l'organisation. »
- Une simple **Constraint UML** est tout aussi contraignante. Utilisez-la pour une règle locale, propre au projet, qui n'a pas besoin de nom (`CO-002`).
- **Portée :** une Policy s'applique à ses *éléments contraints*. Si cette liste est vide, elle s'applique à l'élément qui possède la Policy. Une Policy sur un Package ou un Environment s'applique aux éléments qu'il contient lorsque c'est pertinent (`CO-009`).
- Une Policy n'exige pas de Guardrail. Lorsqu'un Guardrail en est responsable, dessinez Guardrail `«enforces»` Policy.
- Un choix technologique peut lui-même être une contrainte, par exemple « Le système DOIT utiliser le fournisseur X » (`MM-012`).
- Une exigence d'approbation humaine de haut niveau peut être exprimée sous forme de Policy, par exemple « Toute dépense supérieure à 1 000 EUR DOIT être approuvée par un humain » (`HA-003`). Le workflow d'approbation détaillé relève de la modélisation comportementale.

## Ce que vérifie le validateur

**Tools > Knowhere > Validate Knowhere Model**, ainsi que le panneau Validation de StarUML à l'ouverture / l'enregistrement, signalent :

- le stéréotype appliqué au mauvais élément UML ;
- les noms manquants ;
- les propriétés obligatoires manquantes ;
- les valeurs d'énumération hors de la liste autorisée ;
- les valeurs de `capabilities` inconnues ou hors de l'ordre canonique ;
- un `«enforces»` qui ne cible pas une Policy ;
- un Provides Tool qui ne cible pas une Interface ;
- une Constraint sans specification ou avec une portée indéfinie ;
- un `«Template»` sans Documentation (erreur, `TE-V003`), ou dont la Documentation n'a pas les lignes `## Template` et `## Placeholders` dans cet ordre (avertissement, `TE-V004`) ;
- les anciens stéréotypes en texte brut ;
- une référence à un élément absent du fichier (`KH-V001`). Ce cas ne se produit que si un `.mdj` a été modifié hors de StarUML : vérifiez un tel fichier avec `mdj-inspect` avant de l'ouvrir, car StarUML abandonne silencieusement ces références.

Il n'interdit délibérément **pas** les usages UML que Knowhere ne catalogue pas.

## Non couvert par la vue statique

- Les cycles de vie (State Machines UML) sont traités séparément : voir [Modéliser les cycles de vie](state-machines.md).
- Les workflows (Activity UML, y compris les déclencheurs et le pattern Human Approval) sont traités séparément : voir [Modéliser les workflows](workflows.md).
- Les scénarios d'interaction (diagrammes de séquence) sont traités séparément : voir [Modéliser les interactions](interactions.md).
- La détection des conflits entre Policies.
- L'identification de la version du langage à l'intérieur d'un modèle.
