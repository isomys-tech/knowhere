# Limitations connues (alpha)

[English](../en/limitations.md) · **Français**

Knowhere 0.1.0-alpha.2 laisse délibérément de côté les points suivants. Ce sont des lacunes connues, pas des lacunes cachées. Chaque point renvoie à la spécification qui le diffère.

## Comportement

- **Fragments combinés** dans les diagrammes de séquence (`alt`, `opt`, `loop`, `par`). StarUML n'enregistre pas dans le modèle quels messages appartiennent à un fragment ; leur signification ne peut donc pas être retrouvée de manière fiable. Gardez des scénarios linéaires (`IN-005`).
- **Workflows avancés.** Les régions interruptibles, les gestionnaires d'exceptions, les régions d'expansion et le typage détaillé des données conservent leur signification UML simple, sans sémantique Knowhere (`workflow` §4).
- **State machines avancées.** Fork / join, historique, points d'entrée / de sortie, terminate et sous-machines conservent leur signification UML simple. Un comportement d'état ne peut pas référencer un workflow existant défini ailleurs (`state-machine` §3, §6).

## Déploiement

- **UML 2.5 strict.** Le déploiement au niveau type (élément → `«Runtime»`) est un écart délibéré et documenté par rapport à UML 2.5 (`DP-001`, SB-1). Le déploiement fondé sur des artefacts n'est pas un mapping Knowhere (`DP-003`).
- **Hors périmètre.** Topologie d'infrastructure, réseau, spécificités Kubernetes / Docker, réplicas et autoscaling, secrets et observabilité.

## Règles et contraintes

- **Conflits entre Policies.** Les Policies en conflit ne sont pas détectées automatiquement. Une IA d'implémentation doit signaler les conflits (`CO-V005`, `CO-008`).
- **Capacités des modèles.** `MO-V005` (compatibilité d'un `modelId` avec les capacités requises) n'est pas vérifiée automatiquement.

## Versionnement

- **Version du langage.** `0.1.0-alpha.2` identifie le contrat d’entrée des Prompts. Le lecteur accepte `0.1.0-alpha` pour les modèles historiques sans contrat actif.
- **Migration.** Il n'existe encore aucune migration entre versions du langage. Les modèles enregistrés avant le versionnement sont signalés comme non versionnés (`VR-V001`). Leur auteur peut déclarer la version avec **Tools > Knowhere > Declare Language Version...** une fois le modèle conforme.

## Diagrammes et outillage

- **Cycle de vie des vues.** Les statuts de diagramme sont reportés. La baseline validée et le handoff définissent le périmètre du modèle approuvé.

- **StarUML.**
  - La validation dans le panneau propre à StarUML ne s'exécute qu'à l'ouverture / l'enregistrement ; utilisez **Tools > Knowhere > Validate Knowhere Model** à tout moment.
  - Un couloir dessiné par-dessus des actions existantes ne les capture pas : déplacez les actions à l'intérieur.
  - Retirer une garde du texte QuickEdit de la transition ne l'efface pas : videz la propriété `guard`.
- **Site documentaire.** Le site bilingue peut être généré sous forme de fichiers statiques depuis `website/`.
- **Non disponible.** Le projet ne fournit pas de workflows CI/CD ni de génération automatique de code.
