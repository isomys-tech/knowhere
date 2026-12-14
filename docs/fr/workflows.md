# Modéliser les workflows (diagrammes d'activité)

[English](../en/workflows.md) · **Français**

Un workflow décrit les étapes, les décisions et les responsabilités d'un processus. Knowhere utilise pour cela une Activity UML simple, sans stéréotype Knowhere. Les règles se trouvent dans [`specs/45-mappings-uml/workflow.md`](../../specs/45-mappings-uml/workflow.md).

Un workflow décrit du comportement. Il ne modifie jamais l'architecture statique décrite dans [Modélisation statique](static-modeling.md).

## Construire un workflow

1. Sélectionnez le **package** qui le contient dans le Model Explorer, puis **Model > Add Diagram > Activity Diagram**.
2. Utilisez la Toolbox **Activities** :

   | Vous avez besoin de | Utilisez |
   | --- | --- |
   | Début / fin | **Initial** / **Final** (ou **Flow Final** pour terminer une seule branche) |
   | Une étape | **Action** (son nom décrit l'étape) |
   | Une décision et sa fusion | **Decision** / **Merge** |
   | Plusieurs chemins qui mènent à la même étape | dessinez chaque flot directement vers l'**Action** ; un **Merge** est facultatif |
   | Des branches parallèles, puis attendre qu'elles soient toutes terminées | **Fork** / **Join** ; seul un Join synchronise |
   | Un ordre | **Control Flow** entre les nœuds ; pour une boucle (par exemple une boucle de correction), dessinez un flot qui revient vers un nœud antérieur, directement vers l'Action si vous le souhaitez |
   | Une condition de branche | la `guard` du flot qui sort d'une Decision (par exemple `yes`, `no`, `approve`) |

3. **Pour appeler un Tool :** sélectionnez l'Action, définissez `kind` = `callOperation`, et définissez `target` sur l'opération du Tool (par exemple `CRMLookup::getCustomer`). Ajoutez d'abord l'opération au Tool si nécessaire (sélectionnez le Tool, puis **Model > Add > Operation**).

   **Pour appeler un autre workflow :** faites glisser son Activity depuis le Model Explorer sur le diagramme. StarUML crée une Action qui l'appelle (`subactivity`), affichée « nom:Activity ». Sa nature peut rester `opaque`.
4. **Pour montrer qui fait quoi :**
   1. Ajoutez un couloir (**Swimlane**) par élément responsable.
   2. Sélectionnez le couloir, puis choisissez **Tools > Knowhere > Set Partition Element...** (également dans le menu contextuel du diagramme), et choisissez l'élément existant : un `«Agent»`, un `«Human»`, …

   Le nom du couloir n'est qu'une étiquette. C'est le lien vers l'élément qui compte.
5. **Placez chaque nœud dans son couloir.** Déplacez le nœud dans le couloir sur le diagramme, ou faites-le glisser sous le couloir dans le Model Explorer. Dessiner un couloir par-dessus des nœuds existants ne les y place **pas**.
6. **Pour standardiser ce que produit une étape (facultatif) :**
   1. Créez un `«Template»` avec **Knowhere — Elements > Template** dans un diagramme de composants ou de classes, et rédigez sa Documentation ([Modélisation statique](static-modeling.md)).
   2. Sélectionnez l'Action, puis choisissez **Tools > Knowhere > Edit Knowhere Properties...** et choisissez le Template dans **outputTemplate**. Vous pouvez aussi utiliser **Set Output Template...**, disponible dans le menu Tools et dans le menu contextuel du diagramme. Pour retirer le template, choisissez `(none)` ou utilisez **Clear Output Template**.

   Exemple : « Définir la mission » → `TemplateExpressionInitialeMission`. La même boîte de dialogue montre quel template utilise une Action.

## Documenter le workflow et ses étapes

Décrivez le but du workflow dans la **Documentation** de l’Activity et l’intention, le résultat attendu ou les exceptions d’une étape dans la **Documentation** de l’Action. Écrivez sur l’élément de modèle. Le fichier `.mdj` enregistré transmet alors le texte à `mdj-inspect`. Conservez les responsabilités, gardes, appels et Templates dans leurs constructions UML ou Knowhere explicites. Résolvez les contradictions entre le texte et ces constructions avant l’implémentation.

## Exemple

Le workflow de support de l'architecture d'acceptation ([`examples/workflows/`](../../examples/workflows/README.md)) :

```text
Start → Validate request → [information sufficient?]
   yes → (merge)      no → Ask customer → (merge)
(merge) → Agent reasons → Lookup CRM (calls CRMLookup::getCustomer) → Request human approval → [decision]
   approve → Execute → End      reject → End
```

Couloirs :
- **SupportAgent** : représente `«Agent» SupportAgent` ;
- **Approver** : représente un approbateur `«Human»`, et contient « Request human approval ».

C'est le pattern Human Approval : une étape humaine suivie d'une décision. Aucun composant particulier n'est nécessaire.

## Ce que cela signifie

- Un nœud situé dans un couloir qui représente un élément est exécuté par cet élément.
- Un nœud situé hors de tout couloir de ce type a un exécutant **non spécifié** : l'implémenteur choisit.
- Une action qui appelle une opération d'un Tool invoque cette capacité du Tool. Le fournisseur reste libre, sauf si vous l'imposez.
- **Plusieurs flots qui entrent dans une Action sont des alternatives.** L'Action démarre dès que l'un d'eux arrive, et s'exécute de nouveau à chaque nouvelle arrivée, par exemple à chaque retour d'une boucle de correction. Aucun Merge n'est nécessaire.
  - C'est une convention volontaire de Knowhere. En UML 2.5 strict, l'Action attendrait tous ses flots entrants.
  - Pour attendre plusieurs branches parallèles, dessinez un **Join** explicite. La convention s'applique uniquement aux flots de contrôle qui entrent dans une Action ([`workflow.md`](../../specs/45-mappings-uml/workflow.md) §4.1).
- Une étape de workflow n'est **pas** une relation structurelle. « Agent reasons, puis Lookup CRM » ne crée ni n'exige aucun `«uses»` ni aucun Required Tool. Modélisez les dépendances stables dans la vue statique.
- **Une Action dotée d'un template de sortie** doit produire un livrable qui suit la structure du template, avec ses placeholders obligatoires renseignés. Sans template, le format du livrable est libre. Une Action a au plus un template, et un même template peut servir à plusieurs Actions.

## Ce que vérifie le validateur

| Règle | Sévérité | Quand |
| --- | --- | --- |
| WF-V001 | Avertissement | Un couloir contient des nœuds mais ne référence pas d'élément valide. Utilisez **Set Partition Element...**. |
| WF-V002 | Erreur | Un flux n'a pas de source ou de cible : reconnectez-le, ou supprimez-le avec **Edit > Delete from Model**. |
| WF-V003 | Erreur | Un **Merge** n'a pas exactement une sortie. Pour créer des branches, utilisez une **Decision**. |
| WF-V003 | Avertissement | Un Merge a moins de deux entrées : une branche n'est probablement pas connectée. |
| WF-V004 | Avertissement | Une **Decision** a plusieurs entrées : elle sert aussi de Merge. Ajoutez un Merge avant elle. Un second flux d'objet entrant (entrée de décision) est admis. |
| WF-V005 | Avertissement | Les branches d'une Decision ne se distinguent pas : moins de deux sorties, une sortie sans `guard`, ou deux gardes identiques (`else` est admis). |
| WF-V006 | Erreur | Un **Fork** n'a pas exactement une entrée, ou un **Join** n'a pas exactement une sortie. |
| WF-V006 | Avertissement | Un Fork a moins de deux sorties, ou un Join moins de deux entrées : une branche n'est probablement pas connectée. |
| WF-V007 | Erreur | Un nœud **Initial** a une entrée (ou une sortie qui n'est pas un Control Flow), ou un nœud **Final** a une sortie. |
| WF-V009 | Avertissement | Une Action a plusieurs flux de contrôle sortants. En UML, ils démarrent **tous** en parallèle, et les gardes n'en font pas une décision. Utilisez une **Decision**, ou un **Fork** explicite. |
| WF-V010 | Avertissement | Un élément du workflow n'apparaît dans aucun diagramme. **Edit > Delete** retire seulement la vue : l'élément reste dans le modèle et définit toujours le workflow. Réaffichez-le, ou supprimez-le avec **Edit > Delete from Model**. |
| WF-V011 | Avertissement | Synchronisation suspecte (heuristique). Soit un Join attend les branches alternatives d'une même Decision (blocage probable : utilisez un Merge). Soit un Merge ou une Action reçoit les branches parallèles d'un même Fork sans Join (ce qui suit s'exécute une fois par branche : ajoutez un Join pour les attendre toutes). L'absence de cet avertissement ne garantit pas l'absence de blocage. |
| WF-V014 | Erreur | Une Action de nature `callOperation` n'a pas d'opération cible, en général parce que l'opération a été supprimée de son Tool. Sélectionnez de nouveau l'opération, ou changez la nature. |
| WF-V015 | Erreur | Appel d'un autre workflow incohérent. L'Action appelle une sous-activité alors qu'elle cible aussi une opération ou a une autre nature, ou c'est une Action `callBehavior` sans sous-activité. Une Action qui appelle une sous-activité avec la nature `opaque` est correcte. |
| WF-V013 | Erreur | Template de sortie invalide sur une Action : la référence est cassée, elle désigne autre chose qu'un `«Template»`, il y a plusieurs templates, ou un nom a été saisi à la place d'une référence. Corrigez-le avec **Edit Knowhere Properties...**. |
| WF-V013 | Avertissement | Un Tag `outputTemplate` est posé sur autre chose qu'une Action : il est ignoré. |

Le validateur signale seulement : il ne supprime et ne corrige jamais rien. Chaque résultat indique l'Activity, l'élément, son identifiant UML et le détail du problème, par exemple les flux concernés.

## Pas encore couvert

- Les régions interruptibles, les gestionnaires d'exceptions et les régions d'expansion.
- La modélisation détaillée des données des flots d'objets. Les nœuds d'objet et les flots d'objets conservent leur signification UML simple.
- Pour les cycles de vie et le déploiement, voir [Modéliser les cycles de vie](state-machines.md) et [Modéliser le déploiement](deployment.md).
