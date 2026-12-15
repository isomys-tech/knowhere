# Glossaire Knowhere

[English](../en/glossary.md) · **Français**

Les noms de concepts et de propriétés reprennent ceux de StarUML et du modèle `.mdj`. Ce glossaire aide à lire ces noms. Chaque définition renvoie à la spécification ou au guide qui fixe son usage.

## Éléments de structure

| Terme | Sens dans Knowhere et propriétés à lire |
| --- | --- |
| [Agent](../../specs/20-composants/agent.md) | Composant doté d’une mission, qui utilise une capacité d’IA et dispose d’une latitude de décision. `mission` décrit son rôle, `behavior` ses préférences de comportement et `creativity` le degré de créativité souhaité. |
| [Model](../../specs/20-composants/model.md) | Capacité d’IA utilisée par le système. `capabilities` liste les capacités explicites, `requirements` décrit les exigences et `provider` / `modelId` identifient le fournisseur et le modèle s’ils sont imposés. |
| [Tool](../../specs/20-composants/tool.md) | Interface UML d’une capacité appelable. `capability` décrit le service rendu. Les opérations UML portent les signatures d’appel. |
| [Memory](../../specs/20-composants/memory.md) | Capacité de conserver et de restituer des informations acquises à l’exécution pour influencer le comportement futur. `scope` indique la portée et `persistence` la durée de conservation attendue. Ces deux propriétés sont indépendantes. |
| [Knowledge Base](../../specs/20-composants/knowledge-base.md) | Source de connaissance consultable. `contentScope` délimite son contenu, par exemple la documentation produit de référence. |
| [Data Store](../../specs/20-composants/data-store.md) | Composant de stockage architecturalement significatif. `dataScope` identifie les données dont il assure le stockage. |
| [Guardrail](../../specs/20-composants/guardrail.md) | Composant qui applique un contrôle. `controlObjective` décrit l’objectif. La relation `«enforces»` identifie une Policy qu’il applique. |
| [Policy](../../specs/35-regles/policy.md) | Contrainte UML qui exprime une règle obligatoire. `specification` porte la règle, `category` la classe et `verification` décrit sa vérification lorsqu’elle est précisée. La portée vient des éléments contraints et, à défaut, du propriétaire prévu par la spécification. |
| [Router](../../specs/20-composants/router.md) | Composant qui sélectionne une destination ou un traitement. `mission` décrit son rôle de routage. Une décision locale dans une Activity peut s’exprimer avec un Decision Node. |
| [Orchestrator](../../specs/20-composants/orchestrator.md) | Composant de coordination des traitements lorsque cette responsabilité a une identité architecturale. `mission` précise cette responsabilité. |
| [MCP Server](../../specs/20-composants/mcp-server.md) | Composant fournisseur qui expose des Tools via le Model Context Protocol (MCP). Ses Tools sont identifiés par leurs relations avec le serveur. |
| [External System](../../specs/20-composants/external-system.md) | Système hors du périmètre conçu, impliqué dans une interaction ou fournissant un service. |
| [Human](../../specs/25-acteurs/human.md) | Acteur UML représentant un rôle humain, par exemple un utilisateur ou une autorité de décision. |
| [Prompt](../../specs/30-artifacts/prompt.md) | Artefact d’instruction dont `intent` donne le rôle. Le texte final est facultatif. En `0.1.0-alpha.2`, `declaresInputs` peut activer un contrat défini par les attributs UML possédés. |
| [Template](../../specs/30-artifacts/template.md) | Artefact qui définit la forme d’un livrable. Sa documentation porte le contenu de référence. Une Action peut le référencer avec `outputTemplate`. |
| [Runtime](../../specs/40-deploiement/runtime.md) | Nœud UML représentant un environnement d’exécution logiciel. `requirements` précise les contraintes de cet environnement. |
| [Environment](../../specs/40-deploiement/environment.md) | Package UML regroupant un contexte de déploiement. `kind` peut préciser son usage, par exemple `test` ou `production`. |

### Lire les propriétés de Memory et Prompt

- **`Memory.scope`** — `session` limite la mémoire à une conversation, session ou exécution. `agent` la rattache fonctionnellement à un Agent au-delà d’une session. `shared` indique qu’elle peut être partagée entre composants ou Agents.
- **`Memory.persistence`** — `transient` indique que la mémoire s’arrête au contexte d’exécution pertinent. `persistent` indique qu’elle doit lui survivre. La technologie de stockage reste un choix d’implémentation si le modèle la laisse libre. [Spécification Memory](../../specs/20-composants/memory.md#3-propriétés)
- **`Prompt.declaresInputs`** — Le marqueur absent ou faux laisse le contrat libre. Vrai avec zéro attribut donne un contrat explicitement vide. Vrai avec des attributs déclare leurs noms et types d’entrée. La multiplicité UML `1` rend une entrée obligatoire et `0..1` permet de l’omettre. [Spécification Prompt](../../specs/30-artifacts/prompt.md#3-propriétés)

## Relations, comportements et remise du modèle

| Terme | Sens dans Knowhere |
| --- | --- |
| [Modèle, vue, stéréotype et Tag](../../specs/10-metamodele-v0.3.md) | Le modèle porte les identités UML, leurs propriétés et leurs relations. Un diagramme présente des vues de ces mêmes éléments. Un stéréotype du profil identifie le concept Knowhere. Un Tag porte une propriété ou une référence suivant l’encodage approuvé. |
| [Contrainte, préférence et liberté par omission](static-modeling.md) | Une contrainte doit être respectée. Une préférence exprime une qualité attendue. L’omission d’une propriété facultative laisse le choix prévu par la spécification à l’implémentation. |
| [Uses, Requires Tool, Provides Tool et Enforces](../../specs/60-relations/relations.md) | `«uses»` représente une dépendance d’usage. **Requires Tool** déclare le besoin d’un Tool. **Provides Tool** relie un fournisseur au Tool UML qu’il réalise. `«enforces»` relie un Guardrail à la Policy appliquée. |
| [Interaction et Collaboration](interactions.md) | Une Interaction décrit des échanges ordonnés entre participants. La Collaboration et ses rôles typés relient les participants aux éléments du modèle. |
| [Activity, Action, partition et garde](workflows.md) | Une Activity exprime un flux contraint. Une Action est une étape. Une partition peut désigner son responsable par `represents`. Une garde conditionne le passage sur un flux. |
| [Machine à états, transition et déclencheur](state-machines.md) | La machine décrit le cycle de vie d’un élément. Une transition relie deux états. Le déclencheur désigne l’événement pertinent et la garde en précise la condition. |
| [Déploiement](deployment.md) | Le modèle rattache les éléments déployés à des cibles d’exécution au niveau UML prescrit. |
| [Baseline et handoff](../../sop/knowhere-modelling-workflow.md#12-handoff-vers-limplementation-ai) | La baseline est la révision du modèle validée et identifiée par son empreinte. Le handoff transmet cette référence, la version du langage et les décisions applicables à l’Implementation AI. |
| [Development Provider et Target Runtime](../../sop/implementation-contract-v1.md#environnements-et-cible-de-production) | Le Development Provider fournit l’environnement de travail de l’Implementation AI. Le Target Runtime exécute le système livré. |
| [`.mdj`, profil de langage et `mdj-inspect`](../../ai-manual/fr/mdj-encoding.md) | Le `.mdj` est le fichier de projet StarUML. Le profil Knowhere y déclare la version du langage. L’inspecteur résout les références et rend les éléments, contrats et diagnostics lisibles hors ligne. |

## Sujets différés

Les Combined Fragments de séquence (`alt`, `opt`, `loop`, `par`) et les statuts de cycle de vie des vues (`DRAFT`, `ACTIVE`, `ARCHIVED`) sont des évolutions reportées. Dans cette Alpha, utiliser les [workflows](workflows.md) pour le contrôle de flux et la baseline validée pour le périmètre du modèle approuvé. Voir les [limites de l’Alpha](limitations.md).
