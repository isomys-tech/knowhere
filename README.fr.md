# Knowhere

**Alpha** · [Licence MIT](LICENSE) · [Journal des changements](CHANGELOG.md)

[English](README.md) · **Français**

Knowhere est une boîte à outils open source pour le **Model-Based Agentic Systems Engineering (MBASE)**. Elle réunit un langage de modélisation fondé sur UML, une extension StarUML et des outils de vérification pour les systèmes agentiques.

![Illustration de Knowhere montrant des vues UML reliées à des agents, des outils et des données](docs/assets/Knowhere_UML-neo-systèmes-agentiques.png)

**Brain before muscle — Define the system before building it.**

## Du MBSE au MBASE

En **ingénierie système basée sur les modèles (MBSE)**, les modèles servent à définir les exigences, à concevoir et à vérifier un système au fil de son cycle de vie. Le MBASE applique cette approche aux systèmes agentiques. Un modèle versionné explicite les responsabilités des agents, les outils auxquels ils ont accès et les décisions qui reviennent aux humains. L’équipe peut examiner ces choix avant l’implémentation, vérifier celle-ci par rapport au modèle et faire évoluer la pile d’exécution là où le modèle laisse le choix. [Présentation du MBSE par l’INCOSE](https://www.incose.org/group/mbse-initiative/)

**Le modèle est l’actif durable. La pile d’exécution doit rester remplaçable.**

![Structure du système de support générique Knowhere](docs/assets/support-architecture.svg)

- [Installation et premier modèle](docs/fr/getting-started.md) et [glossaire](docs/fr/glossary.md)
- [Exemple de support client](examples/acceptance/README.md)
- [Spécifications du langage](specs/00-specification-generale-v0.3.md) et [Manuel IA](ai-manual/fr/README.md)
- [Procédure de modélisation](sop/knowhere-modelling-workflow.md) et [procédure d’implémentation](sop/knowhere-implementation-workflow.md)

L’extension 0.4.0 cible StarUML 7.x et prend en charge le langage **0.1.0-alpha.2** et les modèles historiques **0.1.0-alpha** sans contrat d’entrée Prompt actif. Knowhere fournit la modélisation, la validation, l’inspection et le cadre de qualification à partir du modèle. L’exécution des agents et la génération automatique de code restent hors du périmètre de l’Alpha. Consultez les [limites de l’alpha](docs/fr/limitations.md), les [consignes de contribution](CONTRIBUTING.md) et les [notices](NOTICE.md).

Pour construire le site documentaire statique bilingue, utiliser Node.js 22.23.4 ou ultérieur et npm 9.6.5 ou ultérieur. Depuis la racine du dépôt, exécuter `cd website && npm ci && npm run build`. Le résultat se trouve dans `website/dist/`.

## Retours et échanges techniques

Si vous essayez Knowhere, partagez un scénario de modélisation, un résultat de validation ou une difficulté rencontrée. Pour vos retours et échanges techniques, contactez [Pierre-Philippe Barzin sur LinkedIn](https://www.linkedin.com/in/pierre-philippe-barzin/).

## À propos d’Isomys

**Knowhere — An Isomys Project.** Créé par Pierre-Philippe Barzin. Isomys est une activité de conseil technologique en cours de construction, axée sur l’architecture, la modélisation, l’audit et l’implémentation de systèmes agentiques.
