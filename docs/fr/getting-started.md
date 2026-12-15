# Prise en main de Knowhere dans StarUML

[English](../en/getting-started.md) · **Français**

Ce guide vous mène de l'installation à un modèle Knowhere enregistré et validé. Il prend environ 15 minutes. Pour la signification de chaque élément, voir [Modélisation statique](static-modeling.md).

Le [glossaire](glossary.md) explique les termes et propriétés de l’interface.

## 1. Installer l'extension

Utilisez **StarUML 7.x** et une copie locale du dépôt.

| Système | Répertoire des extensions utilisateur |
| --- | --- |
| Linux | `~/.config/StarUML/extensions/user/` |
| macOS | `~/Library/Application Support/StarUML/extensions/user/` |
| Windows | `%APPDATA%\StarUML\extensions\user\` |

Créez le répertoire si nécessaire. Copiez-y le dossier complet `staruml-extension` afin que `user/staruml-extension/main.js` existe. Installez une seule copie de l’extension. Redémarrez StarUML et vérifiez le menu **Tools > Knowhere**.

Consultez le [guide d’installation des extensions StarUML](https://docs.staruml.io/v7/user-guide/managing-extensions/) pour confirmer le chemin.

## 2. Créer un diagramme

**File > New**, puis **Model > Add Diagram > Component Diagram**.

Le diagramme de composants (Component Diagram) est la vue structurelle principale. Les groupes Knowhere de la Toolbox apparaissent selon le type de diagramme :

| Groupe de la Toolbox | Éléments | Diagrammes |
| --- | --- | --- |
| Knowhere — Elements | Agent, Model, Tool, Memory, Knowledge Base, Data Store, Guardrail, Router, Orchestrator, MCP Server, External System, Prompt, Template | Component, Class |
| Knowhere — Relations | Uses «uses», Requires Tool, Provides Tool, Enforces «enforces» | Component, Class, Deployment |
| Knowhere — Rules | Policy | Component, Class, Deployment, Use Case |
| Knowhere — Deployment | Runtime, Environment | Deployment |
| Knowhere — Actors | Human | Use Case, Component, Class |

## 3. Créer des éléments

Cliquez sur un élément d'un groupe Knowhere (par exemple **Agent**), puis dessinez un rectangle sur le diagramme. StarUML crée le bon élément UML avec le stéréotype Knowhere. Par exemple, un Agent s'affiche sous la forme `«Agent» Agent1`. Vous n'avez pas besoin de savoir quelle métaclasse UML est utilisée.

Renommez l'élément comme d'habitude (double-clic, ou propriété `name`).

Le premier élément Knowhere que vous créez ajoute aussi le profil **Knowhere** au projet. Laissez-le en place : les éléments y font référence.

Pour afficher un élément existant dans un autre diagramme, faites-le glisser depuis le **Model Explorer**. Ne créez pas un second élément portant le même nom.

## 4. Modifier les propriétés Knowhere

Sélectionnez un élément, puis faites un clic droit sur le diagramme et choisissez **Edit Knowhere Properties...** (également disponible sous **Tools > Knowhere**).

La boîte de dialogue n'affiche que les propriétés définies pour cet élément :

- des champs de texte, comme `mission` pour un Agent ;
- des listes déroulantes, comme `creativity` ;
- des cases à cocher pour les `capabilities` d'un Model.

Les propriétés obligatoires sont marquées `*`. Laissez un champ optionnel vide lorsque vous ne voulez rien imposer : vide signifie « libre choix pour l'implémenteur ».

Les mêmes valeurs sont stockées sous forme de Tags StarUML ; le **Tag Editor** natif fonctionne donc aussi.

## 5. Créer des relations

Choisissez un outil dans **Knowhere — Relations** et faites glisser de l'élément source vers l'élément cible :

| Outil | Glisser de → vers | Exemple |
| --- | --- | --- |
| Uses «uses» | consommateur → fournisseur | SupportAgent → ReasoningModel |
| Requires Tool | composant → Tool | SupportAgent → CRMLookup |
| Provides Tool | fournisseur → Tool | CRMGateway → CRMLookup |
| Enforces «enforces» | Guardrail → Policy | PIIFilter → NoExternalPII |

## 6. Ajouter une Policy

- **Sur un élément :** sélectionnez l'élément (par exemple SupportAgent), faites un clic droit et choisissez **Add Knowhere Policy**. La Policy contraint cet élément.
- **Depuis la Toolbox :** utilisez **Knowhere — Rules > Policy**. La Policy est créée dans le package du diagramme et s'applique à ce package tant que vous ne définissez pas de portée.
- **Pour changer la portée :** sélectionnez la Policy avec les éléments qu'elle contraint, puis choisissez **Tools > Knowhere > Set Policy Scope from Selection**.

Rédigez la règle dans la `specification` de la Policy (dans **Edit Knowhere Properties...**), en utilisant MUST / MUST NOT.

## 7. Valider

**Tools > Knowhere > Validate Knowhere Model** liste les problèmes du modèle courant. Cliquez sur le nom d'un élément pour le sélectionner. Par exemple, un Agent sans `mission` signale `ERROR AG-V003`.

Le panneau **Validation Results** propre à StarUML affiche les mêmes règles à l'ouverture ou à l'enregistrement d'un fichier, si **Preferences > General > Validation > Validate Model** est activé.

## 8. Enregistrer

Le `.mdj` enregistre la **version du langage** Knowhere du modèle : elle est stockée dans le profil Knowhere créé avec votre premier élément. Un modèle créé avec une extension plus ancienne est *non versionné*. Une fois qu'il est conforme, déclarez sa version avec **Tools > Knowhere > Declare Language Version...**.

Un modèle créé avec une extension plus ancienne peut aussi ne pas contenir les stéréotypes ajoutés depuis, par exemple `«Template»`. Ils manquent alors dans le sélecteur **stereotype** de StarUML. Lancez une fois **Tools > Knowhere > Update Knowhere Profile** :
- la commande ajoute les stéréotypes manquants au profil du projet ;
- elle ne duplique ni ne modifie rien de ce qui existe déjà.

La même mise à jour a aussi lieu lorsque vous créez un élément Knowhere depuis la Toolbox.

### Enregistrer le fichier

**File > Save** écrit un fichier `.mdj`. Il contient l'ensemble du modèle : éléments, propriétés Knowhere et relations. C'est le fichier que lit une IA d'implémentation (voir le [manuel IA](../../ai-manual/fr/README.md)).

## Raccourci : l'exemple complet

**File > New**, puis **Tools > Knowhere > Build Acceptance Example** crée l'architecture de référence utilisée tout au long de cette documentation. Exécutez-le **une seule fois** par projet. Une copie enregistrée se trouve dans [`examples/acceptance/`](../../examples/acceptance/README.md).

Pour vérifier le contenu d'un modèle enregistré, depuis la racine du dépôt :

```bash
node staruml-extension/tools/mdj-inspect.js examples/acceptance/knowhere-acceptance.mdj
```
