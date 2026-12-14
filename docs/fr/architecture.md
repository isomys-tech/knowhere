# Architecture de Knowhere

Le projet StarUML enregistré au format `.mdj` sert de baseline. Chaque diagramme présente une vue du même modèle. Un composant réutilisé dans plusieurs diagrammes conserve son identité et ses références.

| Couche | Responsabilité |
| --- | --- |
| [Spécification](../../specs/00-specification-generale-v0.3.md) | Définit le vocabulaire, les correspondances UML et les contraintes. Le [métamodèle](../../specs/10-metamodele-v0.3.md) décrit les éléments et les relations. |
| [Extension StarUML](../../staruml-extension/README.md) | Crée les éléments UML et applique le profil Knowhere. Les stéréotypes et propriétés sont enregistrés dans le modèle. |
| [Validation et inspection MDJ](../../staruml-extension/tools/mdj-inspect.js) | StarUML et la CLI partagent les mêmes règles. L’inspecteur résout les références du modèle enregistré et produit un rapport JSON. |
| [Handoff](../../sop/implementation-contract-v1.md) | Associe le modèle, la version du langage, les décisions et les preuves à une baseline d’implémentation. Le [guide d’encodage MDJ](../../ai-manual/fr/mdj-encoding.md) explique comment retrouver la sémantique. |

![Workflow du support client avec les responsabilités de l’agent et de l’approbateur](../assets/support-workflow.svg)

L’[exemple de support client](../../examples/acceptance/README.md) montre comment réutiliser les éléments dans les vues de structure, d’interaction, de workflow, de cycle de vie et de déploiement.
