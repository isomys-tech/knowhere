# Knowhere — Sémantique des workflows (manuel utilisateur destiné aux IA)

[English](../en/workflow-semantics.md) · **Français**

**Périmètre :** workflows (Activities UML), étape comportementale 2. **Autorité :** [`specs/45-mappings-uml/workflow.md`](../../specs/45-mappings-uml/workflow.md) (décisions `WF-001` à `WF-010`, décision des Gardiens D-ACT-1). En cas de conflit, `/specs` fait foi.

Ce chapitre définit la signification. La sérialisation est définie dans [mdj-encoding.md](mdj-encoding.md) §9.

## 1. Constructions

Un workflow est une `UML::Activity` sans stéréotype Knowhere (`WF-001`, `WF-002`). Les constructions UML natives portent la signification, sans stéréotype, propriété ou relation Knowhere ajoutés (`WF-003`) :

| Construction | Signification |
| --- | --- |
| `InitialNode` | Début du workflow. |
| `ActivityFinalNode` | Fin du workflow entier. |
| `FlowFinalNode` | Fin d'un seul flot. |
| `Action` | Une étape. Son nom la décrit, sauf si elle appelle une opération ou un comportement. Plusieurs `ControlFlow` entrants forment une convergence implicite (§1.1). Plusieurs `ControlFlow` sortants démarrent tous (fork implicite UML). |
| `DecisionNode` + `ControlFlow.guard` sortant | Choix exclusif. Chaque garde est la condition de sa branche. |
| `MergeNode` | Réunion de branches alternatives. Facultatif devant une `Action` (§1.1). |
| `ForkNode` / `JoinNode` | Début / synchronisation de branches parallèles. Un `JoinNode` est le seul moyen de synchroniser. |
| `ControlFlow` | « La cible suit la source. » Les cycles du graphe de flux sont des boucles. |
| `ObjectNode`, pins, `ObjectFlow` | Passage de données, avec la signification UML ordinaire. |
| `Action.triggers` | Événement qui démarre l'étape ou que l'étape attend (`TR-001`). |

Le workflow DOIT être reconstitué uniquement à partir de ces éléments de modèle et de leurs références. Il NE DOIT PAS être déduit des coordonnées, de l'inclusion graphique, des couleurs, des formes ou de la proximité visuelle.

Un `DataStoreNode` d'une `Activity` est un élément de vue comportementale. Ce n'est PAS le `«DataStore»` architectural (`data-store` §3).

## 1.1 Convergence implicite dans une Action (`WF-008`)

Knowhere s'écarte volontairement d'UML 2.5 sur un point, qui est documenté : les flux de contrôle **entrant dans une `Action`**.

| | UML 2.5 canonique | Knowhere |
| --- | --- | --- |
| Plusieurs `ControlFlow` entrants dans une `Action` | Jointure implicite : l'Action attend un jeton sur **tous** ses flux entrants. | Convergence alternative (OU implicite) : l'Action PEUT démarrer dès qu'**un** de ses flux entrants est activé. |
| Activations successives | — | Chaque activation entrante PEUT déclencher une nouvelle exécution de l'Action. |

Règles pour une IA d'implémentation :
- Plusieurs `ControlFlow` entrants dans une `Action` DOIVENT être interprétés comme une convergence alternative. Ils NE DOIVENT PAS être interprétés comme une synchronisation, et l'implémentation NE DOIT PAS attendre tous ces flux.
- Une boucle de correction qui revient directement vers une `Action` est valide. L'Action s'exécute de nouveau à chaque retour.
- Une synchronisation n'existe que là où un `JoinNode` explicite est modélisé. Un `JoinNode` attend toutes ses branches entrantes.
- Un `MergeNode` explicite devant une `Action` a le même sens que la convergence implicite.
- Les `ForkNode` conservent leur sens de parallélisme. Une `Action` ayant plusieurs `ControlFlow` sortants les démarre tous (fork implicite UML).
- Cette convention s'applique **uniquement** aux `ControlFlow` entrants dans une `Action`. Les `ObjectFlow`, les pins et tous les autres nœuds conservent leur sens UML. Elle NE DOIT PAS être généralisée à d'autres éléments.

## 2. Appels d'opération et de comportement

- Une `Action` dont la nature est `callOperation` et dont la cible est une opération d'un `«Tool»` signifie l'invocation de cette opération du Tool (`TO-003`). Le fournisseur reste un choix d'implémentation sauf s'il est imposé (`TO-004`, `MM-014`).
- Une `Action` dont la `subactivity` référence une Activity invoque cette Activity (`WF-010`, D-CALL-1). C'est le cas lorsque sa nature est `opaque`, posée par StarUML quand une Activity est déposée sur un diagramme, ou `callBehavior`, et qu'elle ne cible aucune opération. La nature seule ne constitue pas un appel.
  - Une Action qui référence à la fois une sous-activité et une opération, ou une sous-activité avec une autre nature, est contradictoire (`WF-V015`). Une IA DOIT le signaler et NE DOIT PAS choisir l'une des lectures.
  - Une Action `callOperation` sans opération existante (`WF-V014`) n'invoque rien d'identifiable. Une IA DOIT le signaler.

## 2.1 Livrable attendu (`WF-009`)

- Une `Action` PEUT référencer le `«Template»` du livrable qu'elle doit produire, par `outputTemplate` (cardinalité 0..1, encodage : [mdj-encoding.md](mdj-encoding.md) §9).
- Lorsqu'une Action a un `outputTemplate` valide, son livrable DOIT suivre la structure de la section `## Template` du Template, chaque `{{placeholder}}` étant remplacé par un contenu. Les placeholders décrits comme obligatoires dans la section `## Placeholders` DOIVENT être renseignés. Les placeholders facultatifs PEUVENT être omis. Les contraintes indiquées DOIVENT être respectées.
- Lorsqu'une Action n'a pas d'`outputTemplate`, le format du livrable est libre (`MM-014`). Une IA NE DOIT PAS inventer de contrainte de template.
- Un `outputTemplate` invalide (`WF-V013`) DOIT être signalé. Il NE DOIT PAS être résolu par un nom.
- `outputTemplate` ne modifie ni le sens UML de l'Action, ni l'enchaînement du workflow.

## 2.2 Indications d’implémentation dans la Documentation

Consultez la propriété UML native `documentation` de l’Activity pour son intention générale et celle de l’Action pour l’intention, le résultat attendu ou les exceptions de l’étape. Interprétez le texte à partir du modèle enregistré et des spécifications canoniques. Les explications, les exemples et les choix techniques proposés restent indicatifs. Rattachez toute exigence explicite et non ambiguë du modèle approuvé à l’identifiant de l’élément concerné et vérifiez-la à l’implémentation.

La documentation ne définit aucune syntaxe exécutable. Elle ne crée aucun flux, garde, appel de Tool, pouvoir d’approbation ni lien vers un Template. Utilisez les constructions explicites pour ces obligations. Signalez toute contradiction ou ambiguïté ayant un effet sur le comportement avec l’identifiant de l’Activity ou de l’Action. Soumettez-la à l’autorité compétente avant de vous appuyer sur ce comportement. Voir [l’encodage MDJ](mdj-encoding.md#9-workflows-activity-diagrams) pour les champs de l’inspecteur.

## 3. Responsabilité (`WF-004`)

- Une `ActivityPartition` PEUT représenter un élément existant du modèle (`ActivityPartition.represents` UML). Cet élément est responsable des nœuds que la partition contient, y compris les nœuds des partitions imbriquées.
- L'élément représenté est identifié **uniquement** par la référence, jamais par le nom de la partition. Une partition dont le nom correspond à un élément mais qui n'a pas de référence ne représente rien.
- L'appartenance d'un nœud est l'appartenance définie par le modèle de la partition (ses nœuds), et non l'inclusion visuelle.
- Un nœud situé hors de toute partition représentant un élément a un exécutant **non spécifié**. L'implémenteur PEUT le choisir (`MM-014`). Il NE DOIT PAS être déduit des noms ou de la mise en page.
- Une partition qui contient des nœuds mais n'a pas d'élément représenté valide DEVRAIT être signalée par un avertissement (`WF-V001`).
- La participation humaine utilise le même mécanisme. Une partition représentant un `«Human»` désigne les étapes réalisées par ce rôle humain. Une étape humaine suivie d'une décision exprime le pattern Human Approval (`HA-001`, `HA-002`).

## 4. Workflow et structure (`WF-005`)

- Les flux de contrôle, les flux d'objets, les appels d'opération et la responsabilité des partitions NE DOIVENT PAS être interprétés comme des relations structurelles. Ils NE DOIVENT PAS créer, impliquer ou exiger `«uses»`, un Required Tool ou toute autre dépendance (`relations` §2.2 et §11).
- Une Activity possédée par un élément conserve sa signification UML ordinaire (un comportement possédé par cet élément). Elle ne lui ajoute aucune caractéristique structurelle.

## 5. Validation du graphe (`WF-006`, `WF-007`)

Le validateur contrôle le graphe de l'Activity sur le modèle uniquement, jamais sur la géométrie du diagramme ([`workflow.md`](../../specs/45-mappings-uml/workflow.md) §8).

- **ERREUR, bonne forme UML 2.5 :**
  - `WF-V002` : un flux n'a pas de source ou de cible résolue.
  - `WF-V003` : un MergeNode n'a pas exactement un flux sortant.
  - `WF-V006` : un ForkNode n'a pas exactement un flux entrant, ou un JoinNode n'a pas exactement un flux sortant.
  - `WF-V007` : un InitialNode a un flux entrant ou un flux sortant qui n'est pas de contrôle, ou un nœud final a un flux sortant.
  - `WF-V014` : une Action `callOperation` n'a pas d'opération cible existante (§2).
  - `WF-V015` : un appel d'une autre Activity est incohérent (§2).
  - `WF-V013` : une Action a un `outputTemplate` invalide (§2.1). Le même code devient un AVERTISSEMENT lorsqu'un Tag `outputTemplate` est posé sur un élément qui n'est pas une Action.
- **AVERTISSEMENT, UML valide mais presque toujours involontaire :**
  - `WF-V003` : un MergeNode a moins de 2 flux entrants.
  - `WF-V004` : un DecisionNode n'a pas exactement 1 flux entrant. Un second ObjectFlow entrant est admis comme `decisionInputFlow` UML.
  - `WF-V005` : des branches de décision sont absentes, sans garde ou avec des gardes en double.
  - `WF-V006` : un ForkNode a moins de 2 flux sortants, ou un JoinNode moins de 2 flux entrants.
  - `WF-V009` : une Action a plusieurs flux de contrôle sortants.
  - `WF-V010` : un élément d'une Activity dessinée n'apparaît dans aucun diagramme.
  - `WF-V011` : une heuristique signale un JoinNode alimenté par des branches alternatives d'une même décision. Elle signale aussi un MergeNode, ou une Action par ses flux de contrôle entrants, alimenté par des branches parallèles d'un même fork sans JoinNode.
- `WF-V008` est retirée par `WF-008`. Plusieurs flux de contrôle entrants dans une Action forment une convergence implicite valide (§1.1) et ne sont pas signalés.

Règles d'interprétation pour une IA d'implémentation :
- Le workflow DOIT être interprété selon la sémantique des §1 et §1.1, y compris là où le validateur émet un avertissement. Les flux de contrôle entrants dans une Action convergent (OU implicite). Les flux de contrôle sortants d'une Action démarrent tous (fork implicite). Seul un `JoinNode` synchronise.
- Une IA NE DOIT PAS réinterpréter silencieusement une construction signalée. Par exemple, elle NE DOIT PAS ajouter une synchronisation non modélisée là où `WF-V011` signale des branches parallèles qui convergent vers une Action. Elle DEVRAIT signaler l'avertissement à l'architecte comme une erreur de modélisation probable.
- Un élément signalé par `WF-V010` fait partie du modèle et DOIT être interprété. Son absence des diagrammes DEVRAIT être signalée, car l'architecte peut ignorer qu'il existe.
- `WF-V011` est heuristique. L'absence de cet avertissement NE démontre PAS que le workflow est exempt de blocage.

## 6. Non couvert

Les éléments suivants conservent leur signification UML ordinaire, sans sémantique Knowhere supplémentaire :
- régions interruptibles ;
- gestionnaires d'exceptions ;
- régions d'expansion ;
- typage détaillé des données des flux d'objets.
