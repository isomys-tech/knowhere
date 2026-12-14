# Knowhere — Manuel utilisateur destiné aux IA

[English](../en/README.md) · **Français**

Ce manuel permet à une IA de lire, de revoir ou d'implémenter un modèle d'architecture Knowhere. Il est rédigé pour une interprétation par une machine : règles explicites, identifiants stables, et mots-clés normatifs DOIT, NE DOIT PAS, DEVRAIT et PEUT.

La définition canonique du langage est [`/specs`](../../specs). Ce manuel la résume et cite les identifiants de décision (par exemple `AG-001`). En cas de conflit, `/specs` fait foi.

## Couverture actuelle

Langage Knowhere **0.1.0-alpha** (provisoire, en attente de confirmation par les Gardiens), tel qu'implémenté par l'extension StarUML `ppbarzin.knowhere` 0.3.0. Il couvre :

- l'architecture statique (structurelle) ;
- les scénarios d'interaction linéaires (Sequence Diagrams) ;
- les workflows (Activity Diagrams) ;
- les cycles de vie (State Machines) ;
- le déploiement (Environments, Runtimes, placement des éléments).

## Implémentation d’un modèle validé

Après validation du modèle, utiliser la [SOP d’implémentation](../../sop/knowhere-implementation-workflow.md) et le [contrat v1](../../sop/implementation-contract-v1.md). Ils encadrent la Phase A, la construction et la qualification de la Phase B, dont le contrôle indépendant et les corrections. Le Manuel IA conserve son rôle d’interprétation du modèle.

## Version du langage

Un modèle déclare la version du langage Knowhere à laquelle il se conforme dans son profil `Knowhere` (`VR-001`, [mdj-encoding.md](mdj-encoding.md) §2). Lisez-la en premier.

- Un modèle non versionné, ou un modèle déclarant une version que vous ne connaissez pas, DOIT être signalé.
- Sa conformité NE DOIT PAS être supposée silencieusement.

Les lacunes délibérées sont listées dans [`docs/limitations.md`](../../docs/fr/limitations.md).

## Ordre de lecture

1. [static-semantics.md](static-semantics.md) donne la **signification** de chaque élément, propriété, relation et contrainte, ainsi que le contrat d'interprétation (liberté par omission, intention avant implémentation, contraintes contre préférences).
2. [interaction-semantics.md](interaction-semantics.md) donne la signification des scénarios d'interaction (Lifelines, Messages, ordre, invocation de Tool), et explique pourquoi ils ne créent jamais de structure.
3. [workflow-semantics.md](workflow-semantics.md) donne la signification des workflows (flux, décisions, appels de Tool, responsabilité des couloirs).
4. [state-machine-semantics.md](state-machine-semantics.md) donne la signification des cycles de vie (états, transitions, déclencheurs, gardes, effets, élément propriétaire).
5. [deployment-semantics.md](deployment-semantics.md) donne la signification des Environments, des Runtimes et du placement au niveau type ou au niveau occurrence (y compris la dérogation SB-1).
6. [mdj-encoding.md](mdj-encoding.md) explique **comment** cette sémantique est sérialisée dans un fichier `.mdj` StarUML, et comment la retrouver de manière déterministe.

## Utilitaire de vérification

```bash
node staruml-extension/tools/mdj-inspect.js <model.mdj>
```

Il affiche un résumé JSON déterministe d'un modèle enregistré : éléments, propriétés, relations, portée des Policies, interactions avec messages ordonnés, workflows avec éléments responsables, machines à états avec leur sujet, déploiements avec leur niveau, et constats de validation. [`examples/acceptance/`](../../examples/acceptance/README.md) contient le modèle d'acceptation de bout en bout (structure, interaction, workflow, cycle de vie, déploiement) et sa sortie.
