# Knowhere changelog

[Français](#journal-des-changements-en-français) · [MIT License](LICENSE)

## Alpha 2

**Language** `0.1.0-alpha.2` · **StarUML extension** `0.4.0` · **Implementation contract** `1.0`

- Component diagrams show Knowhere’s `«Tool»` and `«Prompt»` labels and display Policy names alongside their specifications. Existing UML types and references are preserved.
- PR-004 adds optional Prompt input contracts using native UML attributes, primitive types and required or optional multiplicities. `mdj-inspect` distinguishes a missing contract from an explicitly empty one.
- `mdj-inspect --qualify` requires a supported language version and a valid model. Models declaring `0.1.0-alpha` remain readable without automatic migration. An active PR-004 contract requires `0.1.0-alpha.2` and a compatible reader.
- The [English](docs/en/glossary.md) and [French](docs/fr/glossary.md) glossaries explain the concepts and their properties, with links to their specifications.
- The [implementation procedure](sop/knowhere-implementation-workflow.md) makes the evidence expected from independent review and normal entry points explicit.

Knowhere provides modelling, validation, inspection and handoff guidance. See the [alpha limitations](docs/en/limitations.md) for deferred sequence fragments, diagram lifecycle statuses and other coverage limits. See [NOTICE](NOTICE.md) for credits and third-party licences.

## Journal des changements en français

### Alpha 2

**Langage** `0.1.0-alpha.2` · **Extension StarUML** `0.4.0` · **Contrat d’implémentation** `1.0`

- Les diagrammes de composants affichent les libellés Knowhere `«Tool»` et `«Prompt»` et le nom des Policies à côté de leur spécification. Les types et références UML sont préservés.
- PR-004 ajoute les contrats d’entrée facultatifs des Prompts à partir d’attributs UML natifs, de types primitifs et de multiplicités. `mdj-inspect` distingue l’absence de contrat du contrat explicitement vide.
- `mdj-inspect --qualify` exige une version du langage prise en charge et un modèle valide. Les modèles `0.1.0-alpha` restent lisibles sans migration automatique. Un contrat PR-004 actif exige `0.1.0-alpha.2` et un lecteur compatible.
- Les glossaires [français](docs/fr/glossary.md) et [anglais](docs/en/glossary.md) décrivent les concepts et leurs propriétés et renvoient à leurs spécifications.
- La [procédure d’implémentation](sop/knowhere-implementation-workflow.md) précise les preuves attendues de la revue indépendante et des interfaces normales du système.

Consultez les [limites de l’Alpha](docs/fr/limitations.md) pour les fragments de séquence, le cycle de vie des vues et les autres limites de couverture. Les crédits et licences de tiers figurent dans les [notices](NOTICE.md).
