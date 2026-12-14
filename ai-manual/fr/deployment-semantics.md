# Knowhere — Sémantique du déploiement (manuel utilisateur destiné aux IA)

[English](../en/deployment-semantics.md) · **Français**

**Périmètre :** l'endroit où les éléments architecturaux s'exécutent. **Autorité :** [`specs/40-deploiement/deployment.md`](../../specs/40-deploiement/deployment.md) (`DP-001` à `DP-005`, décision des Gardiens SB-1), [`runtime.md`](../../specs/40-deploiement/runtime.md) et [`environment.md`](../../specs/40-deploiement/environment.md). En cas de conflit, `/specs` fait foi.

Ce chapitre définit la signification. La sérialisation est définie dans [mdj-encoding.md](mdj-encoding.md) §11.

## 1. Environment et Runtime

- Un `«Environment»` (Package UML) est un contexte de déploiement (`EN-001`). Il regroupe son contenu par appartenance UML : un `«Runtime»` possédé par un `«Environment»` appartient à ce contexte (`DP-004`).
- Un `«Environment»` N'EST PAS une cible d'exécution. Rien ne s'exécute « sur » lui.
- Un `«Runtime»` (Node UML) est un environnement d'exécution logiciel logique (`RU-001`). Ce n'est pas nécessairement une machine physique. Ses `requirements` sont des exigences d'exécution que l'implémentation DOIT satisfaire lorsqu'elles sont formulées comme des exigences (`RU-002`).
- Aucune relation `contains`, `runsOn` ou `deployedOn` n'existe dans Knowhere.

## 2. Placement au niveau type (canonique, `DP-001`)

- Un `UML::Deployment` dont la source est un élément Knowhere et dont la cible est un `«Runtime»` signifie : **l'élément s'exécute sur ce Runtime**.
- La source est l'élément architectural existant. Un déploiement NE DOIT PAS être lu comme un élément nouveau ou dupliqué.
- Un élément PEUT s'exécuter sur plusieurs Runtimes, et un Runtime PEUT accueillir plusieurs éléments.
- **Dérogation UML 2.5 délibérée (SB-1).** En UML 2.5 strict, on déploie des artefacts ou des instances, et non des composants. Knowhere interprète délibérément ce Deployment direct comme un placement au niveau type. Une IA NE DOIT PAS affirmer qu'il suit la sémantique de déploiement UML 2.5 stricte. L'exception ne s'applique que lorsque la cible est un `«Runtime»`.

## 3. Placement au niveau occurrence (`DP-002`)

- Un `UML::Deployment` entre une instance dont le classifier est un élément Knowhere et une instance de nœud dont le classifier est un `«Runtime»` signifie : **cette occurrence s'exécute sur cette occurrence du Runtime**.
- L'identité architecturale est le classifier. Les instances en décrivent des occurrences ; elles ne définissent pas de nouveaux éléments.
- Les placements au niveau type et au niveau occurrence DOIVENT rester distincts. Un placement au niveau occurrence NE DOIT PAS être généralisé en placement au niveau type, et l'inverse est également interdit.
- L'absence d'instances NE DOIT PAS être lue comme une information manquante.

## 4. Autres déploiements

- Le déploiement par Artifact n'est pas un mapping Knowhere (`DP-003`). Il NE DOIT PAS être utilisé pour déduire quel élément Knowhere s'exécute où.
- Un Deployment UML qui ne relève ni du §2 ni du §3 conserve sa signification UML ordinaire, sans interprétation Knowhere.

## 5. Limites (`DP-005`)

- Un déploiement NE DOIT PAS être interprété comme `«uses»`, un Required ou Provided Tool, une réalisation, une orchestration ou toute autre dépendance structurelle.
- Un élément sans déploiement laisse son environnement d'exécution libre pour l'implémentation (`MM-014`).

## 6. Validation

| Règle | Sévérité | Signification |
| --- | --- | --- |
| `DP-V001` | ERROR | Un élément Knowhere déployé sur une cible qui n'est pas un `«Runtime»`. |
| `DP-V002` | ERROR | Un déploiement dont la cible est un `«Environment»`. |
| `DP-V003` | ERROR | Un déploiement dont la source ou la cible n'est pas résolue. |
| `DP-V004` | ERROR | Un déploiement au niveau occurrence dont le classifier n'est pas résolu, ou une instance Knowhere déployée sur une instance qui n'est pas une instance de `«Runtime»`. |
