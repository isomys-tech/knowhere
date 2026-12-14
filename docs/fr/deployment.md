# Modéliser le déploiement (où les choses s'exécutent)

[English](../en/deployment.md) · **Français**

Le déploiement répond à une seule question : **où s'exécute chaque élément architectural ?** Il ne dit pas de quoi un élément dépend ni comment il est appelé. Les règles se trouvent dans [`specs/40-deploiement/deployment.md`](../../specs/40-deploiement/deployment.md).

## Concepts

| Concept | UML | Signification |
| --- | --- | --- |
| **Environment** | Package `«Environment»` | Un contexte de déploiement (Production, Staging…). Il regroupe ses Runtimes. Rien n'est déployé *sur* un Environment. |
| **Runtime** | Node `«Runtime»` | Un environnement d'exécution logiciel (plateforme de conteneurs, runtime Python, serverless, runtime de modèle local…). Ce n'est pas nécessairement une machine physique. `requirements` optionnel. |
| **Deployment** | Deployment UML | « Cet élément s'exécute sur ce Runtime. » |

## Construire une vue de déploiement

1. Sélectionnez le package, puis **Model > Add Diagram > Deployment Diagram**.
2. Utilisez **Knowhere — Deployment > Environment** pour dessiner `Production`, avec son `kind` défini à `production` dans **Edit Knowhere Properties...**.
3. Utilisez **Knowhere — Deployment > Runtime** pour dessiner chaque Runtime **à l'intérieur** de l'Environment. Un Runtime dessiné ou déplacé à l'intérieur d'un Environment lui appartient (vous pouvez le vérifier dans le Model Explorer).
4. **Faites glisser les éléments existants** (SupportAgent, PIIFilter, CRMGateway…) depuis le Model Explorer sur le diagramme. Ne créez pas de nouvelles copies.
5. Dessinez un **Deployment** (groupe **Deployment** de la Toolbox) de chaque élément vers son Runtime. Un élément peut être déployé sur plusieurs Runtimes, et un Runtime peut héberger plusieurs éléments.

Exemple (modèle de référence dans [`examples/deployment/`](../../examples/deployment/README.md)) :

```text
«Environment» Production
    ├── «Runtime» AgentRuntime        ← SupportAgent, PIIFilter
    └── «Runtime» IntegrationRuntime  ← CRMGateway
```

## Niveau type et niveau occurrence

- **Par défaut, niveau type :** dessinez le Deployment depuis l'élément architectural lui-même vers le Runtime. Cela signifie « ce type d'élément s'exécute sur ce Runtime ».
  - Knowhere utilise délibérément cette forme directe. UML 2.5 strict déploie des artefacts ou des instances, pas des composants, et Knowhere documente cela comme une exception étroite et explicite. Cela maintient l'architecture au niveau type et évite de dupliquer des éléments.
- **Niveau occurrence, uniquement lorsque vous en avez besoin :** pour décrire des occurrences concrètes (par exemple deux instances nommées dans deux régions), créez une **Component Instance** dont le `classifier` est l'élément, et une **Node Instance** dont le `classifier` est le Runtime, puis dessinez le Deployment entre les instances.
  - Ne créez pas d'instances pour un déploiement ordinaire.

## Ce que cela signifie

- Le déploiement dit *où* un élément s'exécute, et rien de plus. Il ne crée jamais de `«uses»`, de Requires / Provides Tool ni aucune autre dépendance. Modélisez-les dans la vue statique.
- Un élément qui n'est déployé nulle part laisse son environnement d'exécution libre pour l'implémenteur (liberté par omission).

## Ce que vérifie le validateur

| Règle | Sévérité | Quand |
| --- | --- | --- |
| DP-V001 | Erreur | Un élément Knowhere est déployé sur quelque chose qui n'est pas un `«Runtime»`. |
| DP-V002 | Erreur | Quelque chose est déployé sur un `«Environment»`. Déployez plutôt sur un Runtime situé à l'intérieur. |
| DP-V003 | Erreur | Un Deployment a une source ou une cible manquante. |
| DP-V004 | Erreur | Un Deployment de niveau occurrence a des instances sans classifier, ou une instance d'un élément Knowhere est déployée sur une instance qui n'est pas un `«Runtime»`. |

Les déploiements UML simples qui n'impliquent pas d'éléments Knowhere (par exemple un artefact sur un Node ordinaire) conservent leur signification UML et ne sont pas signalés.

## Non couvert

Topologie d'infrastructure, réseau, spécificités Kubernetes / Docker, réplicas et autoscaling, secrets, observabilité et CI/CD.
