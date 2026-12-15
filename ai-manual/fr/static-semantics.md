# Knowhere — Sémantique statique (manuel utilisateur destiné aux IA)

[English](../en/static-semantics.md) · **Français**

**Périmètre :** constructions statiques (structurelles) de Knowhere (alpha). **Autorité :** [`/specs`](../../specs) est canonique. Ce chapitre la résume pour une interprétation par une machine et cite les identifiants de décision. En cas de conflit, `/specs` fait foi.

Ce chapitre définit la **signification**. La manière dont cette signification est sérialisée dans un fichier `.mdj` StarUML est définie séparément dans [mdj-encoding.md](mdj-encoding.md).

Les mots-clés DOIT, NE DOIT PAS, DEVRAIT, NE DEVRAIT PAS et PEUT sont normatifs.

## 1. Contrat d'interprétation

Une IA d'implémentation qui lit un modèle Knowhere :

- DOIT respecter toute contrainte (Constraint UML ou Policy) applicable (`CO-*`, `MM-013`).
- DOIT préserver la sémantique définie par `/specs`.
- DEVRAIT satisfaire les préférences et les objectifs de qualité (par exemple `behavior`, `creativity`).
- PEUT choisir tout mécanisme technique que le modèle n'impose pas (`MM-011`).
- NE DOIT PAS transformer une préférence en contrainte technique dure arbitraire, et NE DOIT PAS ignorer une contrainte parce qu'un autre choix semble meilleur (`10-metamodele` §18.3).
- DOIT signaler, plutôt que résoudre silencieusement, les exigences impossibles, contradictoires ou ambiguës de manière bloquante (`CO-008`, `constraints` §13–14).

**Liberté par omission (`MM-014`).** L'absence d'une propriété optionnelle, ou d'une relation optionnelle, signifie que l'implémenteur choisit. Elle NE DOIT PAS être lue comme une erreur, et NE DOIT PAS être comblée par une contrainte inventée.

**Intention avant implémentation (`MM-011`, `Q-005`).** Les propriétés expriment une intention et des qualités attendues. Les paramètres d'inférence (`temperature`, `top_p`, `top_k`, `max_tokens`, `reasoning_effort`) ne sont PAS des propriétés Knowhere (`AG-004`). Si un projet en impose un, il est exprimé sous forme de contrainte.

**Les vues ne sont pas la sémantique (`MM-005`).** Les diagrammes, positions, couleurs et formes ne portent aucune signification. Un élément de modèle affiché dans plusieurs diagrammes est un seul élément.

## 2. Éléments

Chaque élément est identifié par sa métaclasse UML **et** son stéréotype Knowhere. Un stéréotype appliqué à une autre métaclasse est invalide (`*-V001`).

| Concept | Définition (synthèse) | UML + stéréotype | Propriétés (M = obligatoire, O = optionnelle) |
| --- | --- | --- | --- |
| Agent | Composant logiciel piloté par une capacité d'IA, poursuivant une mission, disposant d'une latitude comportementale ou décisionnelle (`AG-006`) | Component `«Agent»` (`AG-001`) | `mission` string M (`AG-002`) ; `behavior` string O = préférence (`AG-003`) ; `creativity` enum O {low, medium, high}, sans valeur par défaut, intention et non paramètre (`AG-009`) |
| Model | Capacité d'IA utilisable par des composants ; abstraite ou concrète (`MO-002`) | Component `«Model»` (`MO-001`) | `capabilities` ensemble O parmi {text, vision, audio, reasoning, structured-output, tool-calling, embedding, image-generation, video-generation} (`MO-003`) ; `requirements` string O (`MO-004`) ; `provider` string O, `modelId` string O = contraintes volontaires lorsqu'elles sont renseignées (`MO-005`) |
| Tool | Capacité invocable (contrat), et non son serveur (`TO-002`) | Interface `«Tool»` (`TO-001`) | `capability` string M ; contrat détaillé = Operations UML (`TO-003`) |
| Memory | Information dynamique acquise ou modifiée à l'exécution pour influencer le comportement futur ; un rôle, et non une technologie (`ME-002`) | Component `«Memory»` (`ME-001`) | `scope` enum O {session, agent, shared} ; `persistence` enum O {transient, persistent} |
| KnowledgeBase | Connaissance de référence principalement fournie au système (`KB-004`) | Component `«KnowledgeBase»` (`KB-001`) | `contentScope` string M (`KB-002`) |
| DataStore | Mécanisme technique de stockage, distinct des rôles Memory/KnowledgeBase (`DS-002`) | Component `«DataStore»` (`DS-001`) | `dataScope` string M (`DS-003`) |
| MCPServer | Composant exposant des capacités via MCP ; présent uniquement lorsque MCP est imposé ou documenté (`MCP-002`) | Component `«MCPServer»` (`MCP-001`) | aucune (`MCP-004`) |
| ExternalSystem | Système hors de la responsabilité de la solution, pas nécessairement hors de l'organisation (`ES-003`) | Component `«ExternalSystem»` (`ES-001`) | aucune (`ES-002`) |
| Guardrail | Composant actif qui contrôle une entrée, une sortie, une décision ou une action pour faire respecter une règle (`GR-002`) | Component `«Guardrail»` (`GR-001`) | `controlObjective` string M |
| Router | Composant identifiable dont la responsabilité principale est de sélectionner une destination ou un chemin (`RO-001`) | Component `«Router»` | `mission` string M |
| Orchestrator | Composant d'exécution coordonnant plusieurs composants, étapes ou workflows (`OR-001`) | Component `«Orchestrator»` | `mission` string M |
| Human | Personne ou rôle humain (`HU-001`) | Actor `«Human»` | aucune (`HU-002`) |
| Prompt | Artefact d'instruction doté d'une identité architecturale ; son texte final n'est pas requis (`PR-002`, `PR-003`) | Artifact `«Prompt»` (`PR-001`) | `intent` string M, `declaresInputs` booléen O (`PR-004`) |
| Template | Contrat de sortie : la structure d'un livrable, et NON un prompt comportemental (`TE-002`). Son contenu est la `documentation` UML, en deux sections qui commencent par les lignes exactes `## Template` (structure avec des `{{placeholder}}`) et `## Placeholders` (signification de chaque placeholder : obligatoire ou facultatif, contraintes) (`TE-003`). Il est référencé par `Action.outputTemplate` (workflow-semantics §2.1). | Artifact `«Template»` (`TE-001`) | `documentation` (UML) M |
| Policy | Règle normative nommée et réutilisable ; une contrainte, jamais une préférence (`PO-003`) | Constraint `«Policy»` (`PO-001`) | règle = `specification` UML M (`PO-002`) ; `category` enum O {security, privacy, safety, compliance, data, performance, availability, cost, business, other} (`CO-006`) ; `verification` string O (`CO-007`) |
| Runtime | Environnement d'exécution logiciel (`RU-001`) | Node `«Runtime»` | `requirements` string O (`RU-002`) |
| Environment | Contexte de déploiement regroupant des éléments déployés (`EN-001`) | Package `«Environment»` | `kind` enum O {development, test, staging, production, other} (`EN-002`) |

Règles d'interprétation :

- Un Agent NE DOIT PAS être assimilé à son Model. Le Model PEUT changer sans changer l'identité de l'Agent (`agent` §4.1).
- `provider` et `model` ne sont PAS des propriétés de l'Agent (`AG-005`). Un Agent sans relation vers un Model laisse le choix du Model libre (`AG-008`).
- Un Router ou un Orchestrator qui satisfait pleinement la définition d'Agent DEVRAIT être modélisé comme un Agent (`RO-003`, `OR-003`). Une décision locale DEVRAIT être un Decision Node UML (`RO-002`). Une simple séquence d'étapes est une Activity UML (`OR-002`, `WF-001`).
- Un Guardrail est le mécanisme et une Policy est la règle. Une Policy PEUT exister sans Guardrail (`GR-002`, `policy` §4).

- Quand un Prompt déclare un contrat d’entrée en `0.1.0-alpha.2` (`PR-004`), l'implémentation DOIT respecter les noms, types primitifs et cardinalités déclarés. Un Prompt marqué et sans attribut a un contrat explicitement vide. Si le marqueur est absent ou faux, Knowhere laisse ce contrat au choix de l'implémentation. Le corps du Prompt est facultatif. La notation Jinja dans un corps fourni ne contraint pas le runtime cible.

## 3. Relations

| Relation | Signification | Mapping |
| --- | --- | --- |
| uses | La source dépend fonctionnellement de la cible pour remplir sa responsabilité ; sens consommateur → fournisseur (`RE-002`) | Dependency UML stéréotypée `«uses»` |
| Required Tool | Le composant source requiert la capacité du Tool (`RE-003`) | Required Interface UML vers une Interface `«Tool»` |
| Provided Tool | La source fournit ou implémente le Tool (`RE-004`) | Interface Realization UML (ou Provided Interface) vers une Interface `«Tool»` |
| enforces | Le mécanisme source est responsable de faire respecter la Policy cible ; sens mécanisme → Policy (`RE-005`) | Dependency UML stéréotypée `«enforces»` |
| realization | Une implémentation réalise un composant logique, uniquement lorsque la sémantique UML de réalisation s'applique (`relations` §6) | Component Realization UML |
| deployment | L'élément s'exécute sur le `«Runtime»` cible (`RE-006`, `DP-001`) | Deployment UML, élément → `«Runtime»` (dérogation UML 2.5 délibérée, SB-1). Voir [deployment-semantics.md](deployment-semantics.md). |
| containment | Regroupement, par exemple un Runtime dans un Environment (`relations` §10) | possession (ownership) UML |

Règles d'interprétation :

- Pour consommer un Tool, un composant DEVRAIT utiliser la Required Interface plutôt que `«uses»` (`relations` §3.4). `«uses»` vers un Tool est toléré avec un avertissement.
- Une relation structurelle décrit une dépendance stable. Une interaction comportementale (message, flux, transition) NE DOIT PAS être convertie automatiquement en relation structurelle (`relations` §2.2, matrice §4).
- `connects-to`, `communicatesWith`, `routesTo`, `orchestrates`, `contains`, `runsOn`, `hasModel`, `hasTool` et `hasMemory` ne sont PAS des relations Knowhere (`RE-001`, `RE-008`, matrice §3).
- Un Human participe au moyen de relations comportementales UML, et non au moyen d'une relation structurelle Knowhere (`relations` §14).
- Un MCP Server fournissant un Tool ne rend pas MCP obligatoire pour ce Tool (`MCP-002`, `TO-004`).
- Les relations UML que Knowhere ne catalogue pas conservent leur signification UML ordinaire (matrice §1).

## 4. Contraintes et Policies

- Toute Constraint UML, stéréotypée `«Policy»` ou non, est normative (`CO-001`, `CO-002`). Sa règle est `specification` (`CO-003`).
- Les contraintes dures utilisent une formulation normative claire (MUST / MUST NOT, DOIT / NE DOIT PAS) (`CO-004`). DEVRAIT, « préférer » ou « si possible » expriment une préférence, et n'apparaissent dans une contrainte que lorsque cette nuance est délibérée (`constraints` §4).
- **Portée** (`CO-005`, `CO-010`, décision des Gardiens SB-2) :
  - la portée est constituée des éléments contraints ;
  - s'il n'y en a aucun, l'élément propriétaire constitue la portée de repli, sauf si le propriétaire ne peut pas représenter une portée de modèle significative ;
  - une contrainte sur un Package ou un Environment s'applique aux éléments contenus auxquels elle est applicable (`CO-009`).
- Une contrainte PEUT imposer une technologie (`MM-012`, `constraints` §10).
- Les conflits détectables entre contraintes DOIVENT être signalés et NE DOIVENT PAS être résolus silencieusement (`CO-008`).
- Une exigence d'approbation humaine de haut niveau PEUT être exprimée uniquement sous forme de contrainte. L'implémentation DOIT alors garantir cette approbation (`HA-003`, `human-approval` §3).

## 5. Hors du périmètre de ce chapitre

La sémantique comportementale est traitée dans des chapitres distincts :

- Workflow en tant qu'Activity UML (voir [workflow-semantics.md](workflow-semantics.md)) ;
- Trigger (`TR-*`) ;
- interactions (voir [interaction-semantics.md](interaction-semantics.md)) ;
- machines à états (voir [state-machine-semantics.md](state-machine-semantics.md)) ;
- le workflow détaillé de Human Approval.

Voir `/specs` pour leurs définitions actuelles.
