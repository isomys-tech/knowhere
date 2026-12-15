# Knowhere — Lire un modèle StarUML `.mdj` (chapitre du manuel utilisateur destiné aux IA)

[English](../en/mdj-encoding.md) · **Français**

**Statut :** alpha · **S'applique à :** langage Knowhere 0.1.0-alpha.2 et 0.1.0-alpha, extension StarUML `ppbarzin.knowhere` 0.4.0, StarUML 7
**Sémantique canonique :** `/specs` (ce chapitre définit uniquement la manière dont cette sémantique est encodée dans un `.mdj`).

Ce chapitre indique à une IA d'implémentation comment retrouver de manière déterministe la sémantique Knowhere à partir d'un fichier de projet StarUML. La signification de chaque construction est définie dans [static-semantics.md](static-semantics.md).

## 1. Structure du fichier

- Un fichier `.mdj` est du JSON. Chaque objet de modèle possède `_type` (métaclasse UML, par exemple `UMLComponent`) et `_id`.
- Une référence est encodée sous la forme `{"$ref": "<_id>"}`. `_parent` est une référence vers l'objet propriétaire.
- **Intégrité des références (`KH-V001`).** Tout `$ref` DOIT désigner un objet du même fichier. Une référence qui ne se résout pas rend le modèle invalide. Elle DOIT être signalée, et l'élément manquant NE DOIT PAS être deviné.
  - StarUML n'écrit jamais une telle référence, car la suppression d'un élément vide les références vers lui. Une référence pendante signifie donc que le fichier a été modifié hors de StarUML, par exemple par une fusion ou par une IA.
  - StarUML abandonne silencieusement une référence non résolue au chargement du fichier. Vérifiez le fichier avant de l'ouvrir.
- Les objets de vue (`_type` se terminant par `View`) et les diagrammes (`_type` se terminant par `Diagram`) ne portent que la mise en page. Ils NE DOIVENT PAS être utilisés comme source de sémantique (`10-metamodele` MM-005, le modèle prime sur le dessin).

## 2. Profil Knowhere et version du langage

- Le projet DOIT contenir un `UMLProfile` dont le `name` est `Knowhere`.
- Le profil possède un `UMLStereotype` par concept et par relation Knowhere. Chaque stéréotype possède une `UMLExtension` dont la `target` est une `UMLMetaClass` nommant la métaclasse UML à laquelle le stéréotype s'applique.

- **Version du langage** (`VR-001`) : le profil `Knowhere` porte un Tag `{"name": "languageVersion", "kind": "string", "value": "<version>"}`.
  - Cette valeur est la version du langage Knowhere à laquelle le modèle se conforme, par exemple `0.1.0-alpha.2`. Ce n'est ni la version de l'extension ni la version de StarUML.
  - Lorsque le Tag est absent ou vide, le modèle est **non versionné** (il est antérieur à la version alpha). Une IA DOIT le signaler, et DOIT également signaler une version qu'elle ne connaît pas (`VR-V001`, `VR-V002`).
  - La version NE DOIT PAS être déduite des stéréotypes, du nom de fichier ou de l'outil.

## 3. Éléments Knowhere

- Un élément EST un élément Knowhere si et seulement si son `stereotype` est une référence vers un `UMLStereotype` possédé par le profil `Knowhere`.
- Le concept Knowhere est identifié par le `name` du stéréotype :

| Stéréotype | Identifiant du concept | `_type` UML |
| --- | --- | --- |
| `Agent` | `agent` | `UMLComponent` |
| `Model` | `model` | `UMLComponent` |
| `Tool` | `tool` | `UMLInterface` |
| `Memory` | `memory` | `UMLComponent` |
| `KnowledgeBase` | `knowledge-base` | `UMLComponent` |
| `DataStore` | `data-store` | `UMLComponent` |
| `Guardrail` | `guardrail` | `UMLComponent` |
| `Router` | `router` | `UMLComponent` |
| `Orchestrator` | `orchestrator` | `UMLComponent` |
| `MCPServer` | `mcp-server` | `UMLComponent` |
| `ExternalSystem` | `external-system` | `UMLComponent` |
| `Human` | `human` | `UMLActor` |
| `Prompt` | `prompt` | `UMLArtifact` |
| `Template` | `template` | `UMLArtifact` |
| `Policy` | `policy` | `UMLConstraint` |
| `Runtime` | `runtime` | `UMLNode` |
| `Environment` | `environment` | `UMLPackage` |

- Un `stereotype` sous forme de simple chaîne (par exemple `"stereotype": "Agent"`) n'identifie PAS un élément Knowhere. Il DOIT être signalé comme un encodage hérité ou invalide, et non interprété.
- Le nom de l'élément est le `name` UML.

## 4. Propriétés

- Une propriété Knowhere est un `Tag` dans le tableau `tags` de l'élément. Son `name` est exactement l'identifiant de propriété de `/specs` (par exemple `mission`, `creativity`, `capabilities`).
- La valeur est la `value` du Tag (string).
- Un Tag manquant, un Tag sans clé `value` (StarUML omet les valeurs vides lors de l'enregistrement) et un Tag dont la `value` est `""` signifient tous **la propriété est absente**. L'absence laisse le choix à l'implémentation (MM-014, liberté par omission). Elle NE DOIT PAS être lue comme une valeur inconnue à inventer.
- Les propriétés enum utilisent le `kind` de Tag `"enum"`. Les valeurs autorisées sont listées dans les `options` du Tag (séparées par des retours à la ligne), et la liste faisant autorité se trouve dans `/specs`.
- `Model.capabilities` (ensemble, décision des Gardiens SB-6) est un Tag `"string"` contenant une liste canonique séparée par des virgules :
  - uniquement des valeurs du vocabulaire approuvé ;
  - aucun espace, aucun doublon ;
  - valeurs dans l'ordre du vocabulaire.

  Exemple : `text,reasoning,tool-calling`. Une chaîne vide signifie absente.
- Le texte de la règle d'une `Policy` est l'attribut UML `specification` de la `UMLConstraint`, et non un Tag (PO-002, CO-003).

### Contrat d'entrée du Prompt (`PR-004`)

- Le Tag facultatif `declaresInputs` a pour `kind` la valeur `"boolean"`. Lire le champ natif `checked`. Un champ `checked` omis vaut faux. L'absence du Tag ou sa valeur fausse signifie que Knowhere n'impose aucun contrat d'entrée.
- Lorsque `checked` est vrai, lire dans l'ordre les `UMLAttribute` directement possédés dans `UMLArtifact.attributes`. Résoudre chaque `type.$ref` vers un `UMLPrimitiveType` nommé `String`, `Integer` ou `Boolean`. `1`, `1..1` et la multiplicité implicite indiquent une entrée obligatoire, `0..1` une entrée facultative.
- `mdj-inspect` expose le tableau ordonné `inputParameters` avec `id`, `name`, `type` (`string`, `integer`, `boolean`) et `required`. Le contrat explicitement vide donne `[]`. Sans contrat, la clé est absente. Résoudre les erreurs de validation du contrat avant consommation. Les vues n'interviennent pas dans cette lecture.
- Un contrat actif exige `0.1.0-alpha.2` et un consommateur compatible PR-004. Le lecteur actuel signale `PR-V005` si la version ne permet pas le contrat. Un ancien inspecteur peut omettre la liste et renvoyer un code de sortie nul même s’il signale `VR-V002`. Pour le handoff, utiliser `mdj-inspect.js --qualify` avec une révision compatible, vérifier `qualification.accepted: true` et examiner les diagnostics.

## 5. Relations

| Encodage | Signification |
| --- | --- |
| `UMLDependency` avec une référence de stéréotype `uses` | `source` utilise `target` (RE-002, consommateur → fournisseur) |
| `UMLDependency` avec une référence de stéréotype `enforces` | `source` (mécanisme d'application) fait respecter la `Policy` `target` (RE-005) |
| `UMLDependency` **sans stéréotype**, `target` = Interface `«Tool»` | `source` requiert le Tool (Required Interface, RE-003). C'est l'encodage produit par la commande StarUML "Add Required Interface" (vérifié dans le code source et confirmé expérimentalement par l'auto-test S12 le 2026-10-07 : `"stereotype": null`, possédée par `source`). |
| `UMLInterfaceRealization`, `target` = Interface `«Tool»` | `source` fournit le Tool (RE-004) |
| `UMLDeployment` | Pas une relation structurelle : voir §11. |

Les relations sont possédées par leur élément `source` (`_parent`). Une relation entre éléments non Knowhere conserve sa signification UML ordinaire.

## 6. Portée d'une Policy (`CO-010`, décision des Gardiens SB-2)

- La portée d'une `Policy` (ou de toute `UMLConstraint`) est `constrainedElements` lorsque cette liste n'est pas vide.
- Lorsque `constrainedElements` est vide, l'élément propriétaire (`_parent`) PEUT être utilisé comme portée de repli déterministe, sauf si le propriétaire n'est pas un élément de modèle (par exemple la racine `Project`). Dans ce cas, la portée est indéfinie et DOIT être signalée.
- Une Policy créée par l'extension Knowhere à partir du contexte d'un élément a `constrainedElements = [owner]`.

## 7. Utilitaire de vérification

`node staruml-extension/tools/mdj-inspect.js <file.mdj>` affiche le résumé déterministe de ces règles : éléments, propriétés, relations, portée des Policies, interactions et constats de validation. C'est un utilitaire de vérification, et non un format d'export.

Chaque constat de validation comporte ces champs :
- `rule` et `severity` ;
- `element` et `id` (l'`_id` UML) ;
- `activity`, pour les éléments d'un workflow ;
- `message` ;
- `detail`, lorsque la règle donne une information propre à l'élément, par exemple les flux concernés.

`toolCalls` liste les appels comportementaux d'opérations de `«Tool»`, à des fins de revue. C'est une information, jamais un constat de validation :
- **workflow** : une Action de `kind` `callOperation` sur une opération d'un `«Tool»` ;
- **interaction** : un message qui n'est pas une réponse, envoyé à une Lifeline typée par un `«Tool»` ou dont la signature est une opération d'un `«Tool»`.

Chaque entrée indique la vue, l'Activity ou l'Interaction, l'élément, le `caller` (l'élément représenté par la partition, ou le type de l'émetteur ; `null` s'il n'est pas spécifié), le `tool`, l'`operation`, et `requiresTool`. `requiresTool` indique si une dépendance Requires Tool existe de l'appelant vers le Tool (`null` si l'appelant n'est pas spécifié).

Un appel sans `requiresTool` N'EST PAS une erreur : un appel comportemental ne prouve pas une dépendance structurelle stable (`WF-005`, `IN-001`). Savoir si la dépendance doit être modélisée relève de la revue de conception.

## 8. Interactions (Sequence Diagrams)

La sémantique se trouve dans [interaction-semantics.md](interaction-semantics.md). Encodage observé dans StarUML 7.0.0 ([`examples/interactions/`](../../examples/interactions/README.md)) :

| Construction | Encodage |
| --- | --- |
| Scénario | `UMLInteraction`, possédée par une `UMLCollaboration` (`_parent`) |
| Participant | Chaque entrée de `UMLInteraction.participants` est une `UMLLifeline`. `represent` → un `UMLAttribute` (le rôle) possédé par la Collaboration (`attributes`). Le `type` du rôle → l'élément existant (par exemple le `UMLComponent` `«Agent»`). |
| Message | Chaque entrée de `UMLInteraction.messages` est un `UMLMessage`. `source` et `target` → des `UMLLifeline`. |
| Ordre | Index dans `UMLInteraction.messages`. StarUML maintient ce tableau trié dans l'ordre du diagramme ; la géométrie n'est donc pas nécessaire. |
| Nature | `messageSort`. Lorsqu'il est absent, il signifie `synchCall`, car StarUML n'écrit pas les valeurs par défaut. |
| Opération appelée | `signature` → une `UMLOperation`. Pour un appel de Tool, elle est possédée par la `UMLInterface` `«Tool»`. |

Pour résoudre un participant, suivre `message.source` (ou `target`) → `UMLLifeline.represent` → `UMLAttribute.type` → élément. Identifier ensuite l'élément comme au §3.

Les motifs suivants sont signalés comme des erreurs de modélisation et NE DOIVENT PAS être lus comme de la structure :
- une `UMLInteraction` dont le `_parent` est un élément Knowhere (`IN-V001`) ;
- un `UMLAttribute` de rôle possédé par un élément Knowhere (`IN-V002`).

Les entrées `UMLCombinedFragment` de `fragments` ne sont pas interprétées (`IN-005`).

## 9. Workflows (Activity Diagrams)

La sémantique se trouve dans [workflow-semantics.md](workflow-semantics.md). Encodage observé dans StarUML 7.0.0 ([`examples/workflows/`](../../examples/workflows/README.md)) :

| Construction | Encodage |
| --- | --- |
| Workflow | `UMLActivity`, dans les `ownedElements` de son propriétaire |
| Nœuds | `UMLActivity.nodes`, ou `UMLActivityPartition.nodes` lorsque le nœud appartient à une partition. Une partition **possède** ses nœuds ; elle est le `_parent` du nœud. Les partitions imbriquées se trouvent dans `subgroups`. |
| Partitions | `UMLActivity.groups` (`UMLActivityPartition`) |
| Flux | `UMLActivity.edges` : `UMLControlFlow` / `UMLObjectFlow` avec `source`, `target` et `guard` (string) |
| Nature de l'action | `UMLAction.kind`. Lorsqu'il est absent, il signifie `opaque`. |
| Appel d'opération | `kind: "callOperation"` ; `target` → une `UMLOperation`. Pour un appel de Tool, elle est possédée par la `UMLInterface` `«Tool»`. |
| Appel de comportement (`WF-010`, D-CALL-1) | `subactivity` → `UMLActivity`, avec un `kind` absent / `"opaque"` (posé par StarUML lorsqu'une Activity est déposée sur un diagramme) ou `"callBehavior"`, et sans `target`. Le `kind` seul ne constitue pas un appel. |
| Triggers | `UMLAction.triggers` → `UMLEvent` (`kind`, `value`) |
| Documentation des Activities et Actions | Chaîne native `documentation` portée par l’élément du modèle, y compris les Actions structurées et leurs Actions internes. |

**Inspection.** `mdj-inspect` restitue le texte non vide à l’identique dans `workflows[].documentation` et dans `workflows[].nodes[].documentation` pour les Actions. Le champ est omis si le texte est absent ou ne contient que des espaces. Les listes de nœuds et de flux incluent les éléments possédés par des Actions structurées. Leur champ facultatif `container` identifie le conteneur structuré le plus proche à partir de la chaîne de possession du modèle. L’inspecteur ne lit ni le texte des vues ni la géométrie du diagramme. Voir [comment interpréter la Documentation](workflow-semantics.md#22-indications-dimplémentation-dans-la-documentation).

**Responsabilité des partitions (`WF-004`).** StarUML 7 ne dispose pas de `ActivityPartition.represents`. L'élément représenté est stocké dans les `tags` de la partition sous la forme :

```json
{ "_type": "Tag", "name": "represents", "kind": "reference", "reference": { "$ref": "<_id of the existing element>" } }
```

- `Tag.reference` est une véritable référence de modèle, sérialisée comme toute référence UML. La résoudre vers l'élément et identifier l'élément comme au §3.
- Un Tag `represents` de tout autre `kind`, une référence manquante ou pendante, ou une référence vers une vue ou un diagramme signifie que la partition ne représente rien (`WF-V001`).
- Le `name` de la partition NE DOIT PAS être utilisé.

Pour trouver l'élément responsable d'un nœud, suivre `node._parent` et ses parents jusqu'à la première `UMLActivityPartition` ayant un `represents` valide. S'il n'y en a aucune, l'exécutant est non spécifié.

**Livrable attendu (`WF-009`).** Le livrable attendu d'une Action est stocké dans les `tags` de l'Action, avec le même encodage :

```json
{ "_type": "Tag", "name": "outputTemplate", "kind": "reference", "reference": { "$ref": "<_id d'un UMLArtifact «Template»>" } }
```

- Il y a au plus un Tag `outputTemplate`. Sa cible DOIT être un `UMLArtifact` portant le stéréotype `«Template»` (§3). Le contenu du template est la `documentation` de cet Artifact (`TE-003`).
- S'il n'y a pas de Tag, ou si le Tag `reference` n'a pas de cible, l'Action n'a pas de template : le format du livrable est libre.
- Un Tag invalide signifie que l'Action n'a pas de template, et il DOIT être signalé (`WF-V013`). Est invalide : un `kind` autre que `reference` avec une valeur non vide, une référence pendante, une cible qui n'est pas un `«Template»`, ou plusieurs Tags. Une valeur ou un nom NE DOIT PAS être résolu vers un Template.

## 10. Machines à états

La sémantique se trouve dans [state-machine-semantics.md](state-machine-semantics.md). Encodage observé dans StarUML 7.0.0 ([`examples/state-machines/`](../../examples/state-machines/README.md)) :

| Construction | Encodage |
| --- | --- |
| Machine à états | `UMLStateMachine`, dans les `ownedElements` de son propriétaire. Le propriétaire (`_parent`) est l'élément dont elle décrit le cycle de vie lorsque ce propriétaire est un élément Knowhere (`SM-002`). |
| Régions | `UMLStateMachine.regions`, et `UMLState.regions` pour un état composite |
| États | `UMLRegion.vertices` : `UMLState`, `UMLFinalState`, `UMLPseudostate` (`kind` : `initial`, `choice`, `junction`, …) |
| Transitions | `UMLRegion.transitions` : `UMLTransition` avec `source` et `target` (sommets) |
| Triggers | `UMLTransition.triggers` → `UMLEvent` possédé. L'événement est identifié par `name` ; `kind` est absent pour `anyReceive` ; `targetOperation` → `UMLOperation` pour un événement d'appel. |
| Garde | `UMLTransition.guard` (string) |
| Effets | `UMLTransition.effects` → comportements possédés (`UMLOpaqueBehavior`, …), identifiés par `name` |
| Entry / do / exit | `UMLState.entryActivities`, `doActivities`, `exitActivities` → comportements possédés |
| Nature de la transition | `kind`. Lorsqu'il est absent, il signifie `external`. |

Le QuickEdit de transition de StarUML (`trigger [guard] / effect`) écrit ces champs : un événement par trigger, la garde, et un effet `UMLOpaqueBehavior`. Le `name` de la transition et le libellé affiché NE DOIVENT PAS être lus comme des triggers (`SM-V002`).

Posséder une State Machine n'ajoute aucune entrée aux `attributes` du propriétaire.

## 11. Déploiement

La sémantique se trouve dans [deployment-semantics.md](deployment-semantics.md). Encodage observé dans StarUML 7.0.0 ([`examples/deployment/`](../../examples/deployment/README.md)) :

| Construction | Encodage |
| --- | --- |
| Appartenance à un Environment | Un `UMLNode` `«Runtime»` dont le `_parent` (ou un ancêtre) est un `UMLPackage` `«Environment»`. Dessiner ou déplacer un Runtime à l'intérieur de la vue de l'Environment définit cette appartenance. |
| Placement au niveau type (`DP-001`) | `UMLDeployment` avec `source` = l'élément Knowhere lui-même (par exemple un `UMLComponent` `«Agent»`) et `target` = un `UMLNode` `«Runtime»`. Possédé par la source. Aucun stéréotype. |
| Placement au niveau occurrence (`DP-002`) | `UMLDeployment` entre une `UMLComponentInstance` (ou une autre `…Instance`) dont le `classifier` → l'élément Knowhere, et une `UMLNodeInstance` dont le `classifier` → un `«Runtime»`. |
| Autres déploiements | Tout autre `UMLDeployment` (par exemple un simple `UMLArtifact` → `UMLNode`) conserve sa signification UML (`DP-003`). |

Le niveau est déterminé à partir du modèle uniquement :

- **instance** : les deux extrémités sont des instances, le classifier de la source est un élément Knowhere, et le classifier de la cible est un `«Runtime»` ;
- **type** : la source est un élément Knowhere et la cible est un `«Runtime»` ;
- **uml** : tout autre cas.

Un `UMLDeployment` n'est jamais une relation structurelle Knowhere (`DP-005`).
