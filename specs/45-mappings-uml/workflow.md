# Knowhere — Mapping Workflow

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.6  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `60-relations/relations` v0.1  
**Identifiant sémantique :** `workflow`

---

## 1. Décision de classification

Knowhere **ne définit pas de stéréotype `«Workflow»` dans cette version**.

Un workflow est représenté directement par :

```text
UML::Activity
```

UML fournit déjà :

- Actions ;
- Control Flows ;
- Object Flows ;
- Decision Nodes ;
- Fork / Join ;
- partitions ;
- triggers ;
- gestion d'exceptions.

Créer un nouveau concept graphique `Workflow` dupliquerait inutilement UML.

---

## 2. Sémantique Knowhere

Lorsqu'une `Activity` est utilisée pour décrire le comportement d'un système agentique, l'IA d'implémentation doit l'interpréter comme une spécification de workflow lorsque le contexte du modèle l'indique.

Aucun stéréotype supplémentaire n'est nécessaire pour porter cette information dans la première version.

---

## 3. Relations avec les autres concepts

Une Activity peut représenter :

- l'orchestration de plusieurs Agents ;
- l'utilisation de Tools ;
- des décisions ;
- des validations humaines ;
- des appels vers External Systems ;
- des étapes contrôlées par des Policies.

Un Orchestrator peut exécuter ou coordonner une Activity, mais sa présence n'est pas obligatoire.

---

## 4. Mapping des constructions

Les constructions UML natives suivantes sont utilisées sans stéréotype, sans propriété et sans relation Knowhere supplémentaires :

| Besoin | Construction UML |
| --- | --- |
| Workflow | `Activity` |
| Début | `InitialNode` |
| Fin du workflow / fin d'un flot | `ActivityFinalNode` / `FlowFinalNode` |
| Étape | `Action` |
| Décision / fusion | `DecisionNode` / `MergeNode` |
| Enchaînement | `ControlFlow` (source → cible) |
| Condition d'une branche | `guard` du `ControlFlow` sortant |
| Parallélisme | `ForkNode` / `JoinNode` |
| Boucle | cycle dans le graphe de `ControlFlow` |
| Passage de données | `ObjectNode`, pins et `ObjectFlow` |
| Démarrage ou attente sur un événement | `triggers` d'une `Action` (mécanisme UML, `TR-001`) |

Le workflow est entièrement défini par ces éléments de modèle et par leurs références.

Il NE DOIT PAS dépendre :

- des coordonnées ;
- de l'inclusion graphique ;
- des couleurs ;
- des formes ;
- de la proximité visuelle.

Le `DataStoreNode` d'une Activity est un élément de vue comportementale et ne remplace pas le concept architectural `DataStore` (`data-store` §3).

### 4.1 Convergence implicite dans une Action (`WF-008`)

Knowhere s'écarte volontairement d'UML 2.5 sur un point précis : les `ControlFlow` entrants dans une `Action`.

| Construction | UML 2.5 canonique | Knowhere |
| --- | --- | --- |
| Plusieurs `ControlFlow` entrants dans une `Action` | Jointure implicite : l'Action attend un jeton sur **tous** ses flux entrants. | Convergence alternative (OU implicite) : l'Action PEUT démarrer dès qu'**un** de ses flux entrants est activé. |
| Activations successives | — | Chaque activation entrante PEUT déclencher une nouvelle exécution de l'Action. |

Règles :

- Un `MergeNode` explicite devant l'Action reste autorisé, mais n'est pas obligatoire. Il a le même sens que la convergence implicite.
- Lorsqu'une synchronisation entre plusieurs chemins est nécessaire, un `JoinNode` explicite DOIT être utilisé.
- Les `ForkNode` conservent leur sémantique de parallélisme. Une `Action` ayant plusieurs `ControlFlow` sortants conserve le fork implicite UML : tous les flux sortants démarrent.
- Cette convention concerne uniquement les `ControlFlow` entrants dans une `Action`. Les `ObjectFlow`, les pins et les autres nœuds conservent leur sémantique UML. Elle NE DOIT PAS être généralisée à d'autres éléments sans décision spécifique.

Raison : un modèle Knowhere est destiné à une IA d'implémentation qui interprète des intentions architecturales et comportementales, et non à un moteur d'exécution UML. Une boucle de correction ou une convergence de branches alternatives se dessine directement, sans élément UML supplémentaire qui n'apporterait pas d'information.

---

## 5. Invocation d'un Tool ou d'une opération

Une `Action` dont l'action UML est un appel d'opération (`callOperation`) et dont la cible est une opération d'un `«Tool»` exprime l'invocation de cette opération du contrat (`TO-003`).

Le fournisseur du Tool reste libre lorsqu'il n'est pas imposé (`TO-004`, `MM-014`).

Une Action peut également appeler une autre Activity (`WF-010`, décision D-CALL-1).

L'appel est porté par la référence `subactivity` de l'Action, qui désigne l'Activity appelée. Il est reconnu lorsque :

- le `kind` de l'Action est `opaque`, qui est la valeur posée par StarUML lorsqu'une Activity est déposée sur un diagramme, ou `callBehavior` ;
- l'Action ne désigne pas d'opération (`target` vide).

Le `kind` seul ne suffit pas : une Action `callBehavior` sans `subactivity` n'appelle rien.

Une Action qui désigne à la fois une `subactivity` et une opération, ou dont le `kind` est autre que `opaque` ou `callBehavior`, est contradictoire (`WF-V015`).

Une Action `callOperation` DOIT désigner une opération existante (`WF-V014`).

### 5.1 Livrable attendu d'une Action (`WF-009`)

Une `Action` PEUT désigner le `«Template»` du livrable qu'elle doit produire (`30-artifacts/template`).

Mapping : un Tag nommé `outputTemplate`, de type `reference`, porté par l'`Action`. Sa référence désigne le `«Template»`.

Règles :

- **Cardinalité 0..1.** Une `Action` désigne au plus un Template.
- **Référence réelle.** Le Template est identifié uniquement par la référence, jamais par un nom écrit dans un texte ou dans la valeur d'un Tag.
- **Liberté par omission.** Une `Action` sans `outputTemplate` laisse la forme de son livrable libre (`MM-014`). Un Tag `outputTemplate` sans référence est équivalent à une absence.
- La sémantique UML de l'`Action` est inchangée : `outputTemplate` décrit la forme du livrable, pas l'enchaînement des étapes.
- `outputTemplate` n'a de sens que sur une `Action`.

Exemple :

```text
Action « Définir la mission »  —outputTemplate→  «Template» TemplateExpressionInitialeMission
```

---

## 6. Responsabilité d'une étape

Une `ActivityPartition` PEUT représenter explicitement un élément architectural existant, responsable des nœuds qu'elle contient.

Cette règle reproduit la sémantique UML `ActivityPartition.represents`.

L'élément représenté est l'élément existant du modèle.

Il NE DOIT PAS être dupliqué, et le nom de la partition NE DOIT PAS servir à l'identifier.

L'appartenance d'un nœud à une partition est celle définie par le modèle (nœuds de la partition).

Un nœud situé hors de toute partition représentant un élément laisse son exécutant non spécifié (liberté par omission, `MM-014`).

Une partition qui contient des nœuds sans représenter un élément valide DEVRAIT produire un avertissement.

La participation humaine utilise le même mécanisme : une partition représentant un `«Human»` désigne les étapes réalisées par ce rôle humain (pattern `human-approval`).

---

## 7. Workflow et structure

Un flux, un appel d'opération ou une responsabilité de partition NE DOIT PAS être interprété comme une relation structurelle.

Il NE DOIT PAS créer, impliquer ou exiger automatiquement une dépendance structurelle (`relations` §2.2 et §11).

---

## 8. Validation

### WF-V001 — Partition de responsabilité

Une `ActivityPartition` qui contient au moins un nœud et qui ne représente pas un élément de modèle valide produit un **avertissement**.

### Règles structurelles du graphe (`WF-006`)

Les règles suivantes portent uniquement sur le modèle (nœuds, flux et leurs références), jamais sur la géométrie du diagramme.

Une **erreur** correspond à une contrainte de bonne forme d'UML 2.5. Un **avertissement** signale une construction UML valide mais presque toujours involontaire.

Les flux comptés sont les `ActivityEdge` de l'Activity (`ControlFlow`, `ObjectFlow`, `ActivityInterrupt`) dont l'autre extrémité est résolue.

| Règle | Sévérité | Condition |
| --- | --- | --- |
| `WF-V002` | erreur | Un flux n'a pas de source ou de cible résolue. |
| `WF-V003` | erreur | Un `MergeNode` n'a pas exactement un flux sortant (UML `MergeNode::one_outgoing_edge`). |
| `WF-V003` | avertissement | Un `MergeNode` a moins de deux flux entrants. |
| `WF-V004` | avertissement | Un `DecisionNode` n'a pas exactement un flux entrant. Deux flux entrants sont admis lorsque l'un d'eux est un `ObjectFlow`, qui peut jouer le rôle de `decisionInputFlow` UML (StarUML ne permet pas de le désigner explicitement). |
| `WF-V005` | avertissement | Un `DecisionNode` a moins de deux flux sortants, ou un flux sortant sans `guard`, ou deux `guard` identiques (`else` est admis). |
| `WF-V006` | erreur | Un `ForkNode` n'a pas exactement un flux entrant, ou un `JoinNode` n'a pas exactement un flux sortant (UML `ForkNode::one_incoming_edge`, `JoinNode::one_outgoing_edge`). |
| `WF-V006` | avertissement | Un `ForkNode` a moins de deux flux sortants, ou un `JoinNode` moins de deux flux entrants. |
| `WF-V007` | erreur | Un `InitialNode` a un flux entrant ou un flux sortant autre qu'un `ControlFlow`, ou un nœud final a un flux sortant (UML `InitialNode::no_incoming_edges`, `control_edges` ; `FinalNode::no_outgoing_edges`). |
| `WF-V009` | avertissement | Une `Action` a plusieurs `ControlFlow` sortants. En UML, **tous** démarrent en parallèle (fork implicite). |
| `WF-V010` | avertissement | Un nœud, un flux ou un groupe d'une Activity dessinée n'apparaît dans aucun diagramme. Il reste dans le modèle et continue de définir le workflow. |

Une Activity est dessinée lorsqu'elle possède un Activity Diagram ou qu'au moins un de ses éléments a une vue.

`WF-V008`, qui signalait toute `Action` ayant plusieurs `ControlFlow` entrants, est **retirée** par la convention de convergence implicite (§4.1, `WF-008`). Les seules convergences suspectes sont signalées par `WF-V011`.

### WF-V014 — Appel d'opération sans opération (`WF-010`)

**Erreur** lorsqu'une `Action` de `kind` `callOperation` ne désigne pas une `Operation` existante (UML `CallOperationAction::operation [1]`).

C'est notamment la trace d'une opération supprimée de son `«Tool»` : la suppression d'un élément dans StarUML vide les références vers cet élément.

### WF-V015 — Appel d'Activity incohérent (`WF-010`)

**Erreur** lorsqu'une `Action` :

- est de `kind` `callBehavior` sans `subactivity` résolue ;
- ou désigne une `subactivity` en même temps qu'une opération (`target`) ;
- ou désigne une `subactivity` avec un `kind` autre que `opaque` ou `callBehavior`.

Une `Action` `opaque` qui désigne une `subactivity` est valide : elle appelle cette Activity.

Limite : lorsque l'Activity appelée est supprimée, StarUML vide `subactivity`. Une Action `opaque` redevient alors une étape ordinaire, sans trace détectable.

### WF-V013 — Livrable attendu (`WF-009`)

**Erreur** sur une `Action` dans l'un de ces cas :

- elle porte plus d'un Tag `outputTemplate` ;
- son Tag `outputTemplate` n'est pas de type `reference` et sa valeur n'est pas vide ;
- la référence ne peut pas être résolue ;
- la référence désigne un élément qui n'est pas un `«Template»`.

**Avertissement** lorsqu'un Tag `outputTemplate` est porté par un élément qui n'est pas une `Action` : il est ignoré.

Une `Action` sans `outputTemplate` est valide. L'identifiant `WF-V012`, abandonné, n'est pas réutilisé.

### WF-V011 — Synchronisation suspecte (heuristique, `WF-007`, `WF-008`)

**Avertissement** lorsque :

- un `JoinNode` attend des branches **alternatives** d'un même `DecisionNode` : une seule peut arriver, ce qui produit un blocage probable ;
- un point de convergence reçoit des branches **parallèles** d'un même fork sans `JoinNode`. Le point de convergence est un `MergeNode`, ou une `Action` par ses `ControlFlow` entrants (§4.1). Ce qui suit s'exécute alors une fois par branche, alors qu'une synchronisation était probablement voulue.

Un fork est un `ForkNode` ou une `Action` ayant plusieurs `ControlFlow` sortants (fork implicite UML).

Détection : pour chaque flux entrant du nœud contrôlé, un parcours remonte les flux en amont. Le parcours :

- ne repasse jamais par le nœud contrôlé ;
- visite chaque nœud au plus une fois ;
- pour un `JoinNode`, s'arrête aux forks, qui fournissent légitimement toutes les branches ;
- pour un `MergeNode` ou une `Action`, continue au-delà des forks, afin d'enregistrer aussi les forks imbriqués. Pour une `Action`, seuls ses `ControlFlow` entrants sont analysés.

La règle se déclenche lorsque deux flux entrants distincts atteignent la même origine par deux flux sortants différents de cette origine.

Limites : cette règle détecte uniquement ces deux motifs. Elle NE DÉMONTRE PAS l'absence de blocage. Certaines constructions ne sont pas détectées, par exemple un blocage derrière un fork : un `JoinNode` qui attend une branche alternative d'une décision et une branche issue d'un fork situé derrière cette décision. Elle peut produire un avertissement sur une construction volontaire. L'avertissement doit alors être examiné, puis accepté.

La validation signale seulement. Elle NE DOIT PAS supprimer ni corriger un élément du modèle.

---

## 9. Décisions

### WF-001 — Workflow = UML Activity

**Statut : APPROUVÉ**

### WF-002 — Pas de stéréotype `«Workflow»` dans la première version

**Statut : APPROUVÉ**

### WF-003 — Les constructions d'Activity UML natives suffisent

Aucun stéréotype, aucune propriété et aucune relation Knowhere ne sont ajoutés pour le flux, les décisions, le parallélisme, les données ou les événements.

**Statut : APPROUVÉ** (décision des Gardiens D-ACT-1, 2026-10-08)

### WF-004 — Une partition PEUT représenter l'élément responsable

Sémantique de `ActivityPartition.represents`. Un nœud hors partition représentée a un exécutant non spécifié. Une partition sans élément représenté valide produit un avertissement.

**Statut : APPROUVÉ** (décision des Gardiens D-ACT-1, 2026-10-08)

### WF-005 — Le comportement ne crée pas de structure

**Statut : APPROUVÉ** (décision des Gardiens D-ACT-1, 2026-10-08)

### WF-006 — Validation structurelle du graphe d'une Activity

Les règles `WF-V002` à `WF-V010` (§8, sauf `WF-V008` retirée par `WF-008`) vérifient les contraintes de bonne forme UML et signalent les constructions UML involontaires. Elles n'ajoutent aucune sémantique et ne dépendent jamais de la géométrie.

**Statut : APPROUVÉ** (décision des Gardiens, 2026-11-17)

### WF-007 — Détection heuristique des synchronisations suspectes

`WF-V011` (§8) est un avertissement heuristique, déterministe et borné. Il ne démontre pas l'absence générale de blocage.

**Statut : APPROUVÉ** (décision des Gardiens, 2026-11-17)

La règle `WF-V012`, qui comparait le dessin d'un couloir et l'appartenance des nœuds dans le modèle, a été proposée puis **abandonnée** : Knowhere n'utilise pas la géométrie du diagramme (§4).

### WF-008 — Convergence implicite des ControlFlows entrants dans une Action

Plusieurs `ControlFlow` entrants dans une `Action` représentent une convergence alternative (OU implicite), et non la jointure implicite d'UML 2.5 (§4.1). Une synchronisation exige un `JoinNode` explicite. C'est un écart volontaire et documenté par rapport à UML 2.5, limité aux `ControlFlow` entrants dans une `Action`.

Conséquence pour la validation : `WF-V008` est retirée ; `WF-V011` signale une `Action` qui reçoit des branches parallèles d'un même fork sans `JoinNode`.

**Statut : APPROUVÉ** (décision des Gardiens, option A, 2026-11-17)

### WF-010 — L'appel d'une Activity est porté par `subactivity` (D-CALL-1)

Une `Action` appelle l'Activity désignée par sa `subactivity` lorsque son `kind` est `opaque` ou `callBehavior` et qu'elle ne désigne pas d'opération. C'est le mécanisme natif de StarUML. Les contradictions sont signalées par `WF-V015`, et un `callOperation` sans opération par `WF-V014`.

**Statut : APPROUVÉ** (décision des Gardiens D-CALL-1, 2026-11-19)

### WF-009 — Une Action PEUT désigner le Template de son livrable

Propriété facultative `outputTemplate` d'une `Action` : un Tag de type `reference` vers un `«Template»`, cardinalité 0..1 (§5.1). Elle ne modifie pas la sémantique UML de l'`Action`. Aucun `inputTemplate` n'est défini.

**Statut : APPROUVÉ** (décision des Gardiens, 2026-11-19)

---

**Fin du document v0.6**
