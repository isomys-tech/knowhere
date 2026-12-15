# Contrat d’implémentation Knowhere v1

**Version du contrat** `1.0` · **Version du langage compatible** `0.1.0-alpha.2` et `0.1.0-alpha`

Ce contrat fixe les obligations communes de construction et de preuve. La [procédure d’implémentation](knowhere-implementation-workflow.md) prescrit leur ordre d’application. Les [spécifications](../specs/) définissent la sémantique du langage. Le modèle validé et les décisions approuvées par l’autorité compétente définissent l’architecture propre au système. Consulter le [Manuel IA](../ai-manual/fr/README.md) correspondant à la version du modèle. En cas d’écart entre ces sources, appliquer la priorité prévue par la gouvernance Knowhere et soumettre toute contradiction architecturale à l’autorité compétente.

## Baseline et liberté technique

Identifier les octets du `.mdj` par SHA-256, sa version Knowhere déclarée, la révision des références Knowhere, les constats de validation et les arbitrages applicables. Une version absente ou incompatible ou une erreur de validation non résolue empêche de qualifier la conformité à la baseline. Documenter les avertissements examinés. Une modification architecturale approuvée donne lieu à une nouvelle baseline et à la réévaluation des preuves affectées.

Distinguer ce que le modèle impose, ce qu’il recommande et ce qu’il laisse libre. Préserver les identifiants UML et leurs références dans la traçabilité, y compris si plusieurs éléments partagent une même implémentation. Lire la Documentation des Activities et Actions dans le modèle ou l’inspection. La rattacher à son élément et à son périmètre. Une description peut éclairer un résultat ou une décision architecturale sans, à elle seule, créer une garde, une autorisation ou une Policy. Conserver les liens typés, les responsabilités et les contraintes effectivement modélisés. Faire résoudre les contradictions significatives avant d’exécuter le comportement concerné.

## Environnements et cible de production

Le **Development Provider** désigne l’environnement de travail de l’Implementation AI et gouverne ses outils, conventions et permissions de développement. Le **Target Runtime** exécute le système livré. Respecter les contraintes de déploiement, de modèle et d’exécution explicitement imposées. À défaut, choisir et justifier le runtime selon les besoins du système, les intégrations, les ressources d’exploitation et le coût de maintenance. Un changement de provider de développement ne modifie pas en lui-même l’intention du modèle. Isoler les adaptations du provider et du runtime des obligations communes de ce contrat.

Viser une implémentation complète exploitable en production. Une réduction à un pilote, un prototype ou un MVP exige un mandat explicite. Les tranches verticales servent à construire et à vérifier progressivement cette cible. Choisir une architecture proportionnée aux risques et aux opérations réelles. Préparer l’installation, la configuration, les secrets, les permissions, la supervision, la sauvegarde et la reprise nécessaires. Séparer la qualification de la version des autorisations de publication, de mise en service et d’opération sur des services réels.

## Traduction du modèle

- **Agents, Models et instructions** — Préserver missions, responsabilités, capacités, collaborations, accès et autorités. Rendre disponibles les interactions libres autorisées et engager le workflow contraint seulement selon le déclencheur et l’intention applicables. Garder les Prompts architecturaux distincts des instructions propres au runtime. Ajouter une Skill lorsqu’un mode opératoire réutilisable le justifie.
- **Tools et données** — Préserver les références et contrats d’opérations explicites, les permissions et les restrictions de données. Le fournisseur d’un Tool et le recours à MCP restent libres lorsqu’ils ne sont pas imposés. Respecter la différence entre connaissance officielle, mémoire active, données d’exploitation et preuves. Protéger les secrets, l’isolation des espaces et la provenance des entrées.
- **Activities et livrables** — Préserver les partitions responsables, subactivities, appels, gardes, boucles et synchronisations selon la version Knowhere. Suivre la référence `outputTemplate` quand elle existe et vérifier le livrable effectivement émis. Un Template définit le livrable, tandis que le contrat d’exécution relie les faits et décisions aux gardes.
- **Autorisations et effets externes** — Vérifier l’autorité, l’objet exact, la décision et sa portée au point d’effet. Si une réponse est perdue, distinguer effet confirmé, effet absent et résultat inconnu. Réconcilier avant rejeu lorsqu’il existe une incertitude sur l’état réel. Identifier les tentatives et reçus avec assez de contexte pour empêcher de confondre deux objets, décisions ou exécutions. Choisir les clés, retries et la persistance selon le risque et les garanties du fournisseur.

### Contrats d’entrée des Prompts (PR-004)

Pour un Prompt qui déclare un contrat en `0.1.0-alpha.2`, consommer les attributs UML du modèle ou le tableau ordonné `inputParameters` d’un [inspecteur compatible PR-004](../ai-manual/fr/mdj-encoding.md#contrat-dentrée-du-prompt-pr-004). Préserver les identifiants UML dans la traçabilité et respecter le nom, le type et le caractère obligatoire de chaque entrée. Une liste vide représente un contrat explicitement vide. Pour un marqueur absent ou faux, Knowhere laisse les entrées au choix de l’implémentation et les attributs UML historiques conservent leur sens.

Épingler dans le handoff la révision de l’inspecteur, des spécifications et du Manuel IA qui prend en charge PR-004. Un lecteur antérieur peut accepter le profil `0.1.0-alpha` et omettre la liste. En présence d’un contrat déclaré dans le modèle, une sortie sans `inputParameters` ne constitue pas une preuve de conformité. Pour qualifier le contrat, exécuter `mdj-inspect.js --qualify`, vérifier `qualification.accepted: true` et examiner les diagnostics. Une version inconnue ou un lecteur sans prise en charge PR-004 bloque le périmètre concerné, quel que soit le code de sortie d’un ancien lecteur.

Respecter le corps exact lorsqu’il est imposé. À défaut, l’Implementation AI peut produire le texte à partir de l’intention du Prompt et de ses entrées. Si le texte fourni emploie la notation Jinja, en préserver le comportement avec une matérialisation compatible. Le choix du moteur de rendu et du Target Runtime reste libre dans les contraintes du modèle.

## Résultats, décisions et gardes exécutables

Pour chaque sortie qui influence une transition ou un effet, identifier dans la baseline le producteur, le destinataire, la portée, la ou les gardes et l’autorité qui décide. Définir dans l’implémentation une représentation vérifiable adaptée au domaine. Séparer logiquement les faits suivants lorsqu’ils existent, même si plusieurs sont transportés dans le même objet.

| Fait | Informations à préserver |
| --- | --- |
| Résultat de l’opération | Ce qui a été exécuté, ses effets connus et ses preuves. |
| État de traitement | L’étape est en cours, en attente ou terminée pour un objet et une tentative identifiés. |
| Avis indépendant | Son auteur, l’objet et la version examinés, le résultat, les limites et preuves. |
| Décision de l’autorité | Le signataire compétent, le choix, l’objet et sa portée, les éventuelles réserves. |
| Conformité et autorisation | La conformité se démontre sur des preuves. La permission d’exécuter un effet doit être vérifiée séparément selon le modèle. |

Une erreur technique, un résultat inconnu ou une absence de preuve doit suivre une issue explicite et testée. Une garde doit pouvoir être évaluée sur les valeurs et références autorisées. Valider leur présence, leur portée et leur pertinence avant la transition. Prévoir le parcours applicable aux valeurs absentes, contradictoires ou inconnues sans fabriquer de verdict ni exécuter un effet critique par défaut. Relier gardes et transitions à leurs identifiants UML et les couvrir par des tests. Quand plusieurs preuves coexistent sur une même version, conserver leur contexte, notamment l’objet, l’étape, l’auteur et la tentative.

Les libellés de statut appartiennent au domaine. Par exemple, un `BLOCKED`, `PARTIAL` ou `INDETERMINE` peut décrire une tâche ou un avis et laisser d’autres tâches réalisables. Une clôture de traitement peut conserver cet écart visible pour une décision ultérieure. Elle ne prouve pas une conformité. Propager un blocage à une portée supérieure uniquement si une dépendance, une garde ou une autorité prévue par le modèle l’exige. Un retry borné ou une interruption technique ne confère pas d’autorité pour trancher une décision de domaine. Les tests couvrent les issues nominales, non conformes, inconnues, partielles et interrompues selon les contrats applicables.


### Exemple de contrat d’Action

Un contrôle peut produire un avis portant sur une tâche et une tentative identifiées. Une décision distincte peut terminer le traitement malgré un avis défavorable, lorsque le modèle confie ce choix au responsable. Le contrat encode l’écart, la référence du rapport et la décision de clôture. La garde de poursuite d’une autre tâche vérifie ses propres prérequis. Une tâche qui dépend d’une validation technique reste en attente si cette preuve manque. Le test doit démontrer à la fois que la tâche indépendante avance et que le passage soumis à conformité est refusé. Cet exemple illustre une traduction de domaine et ne fixe aucun comportement par défaut à un modèle qui l’omet.

## Preuves et qualification

Pour chaque obligation applicable, fournir sa référence UML ou la décision approuvée, son interprétation, le composant qui l’implémente, la version candidate et les preuves de test ou de revue. Les traces identifient les opérations et décisions significatives sans exposer de secrets ni de données au-delà du périmètre autorisé. Une absence de preuve reste explicite, y compris lorsqu’un contrôle est bloqué ou hors périmètre. Un classement « non applicable » exige une justification.

Tester selon les risques, notamment les contrôles d’autorité et d’accès, les interactions libres, les workflows et leurs croisements, les chemins d’échec, les transitions, les effets incertains et la reprise. Les doubles déterministes vérifient les contrats. Les comportements dépendant d’un Model exigent une qualification représentative avec un vrai Model. Les intégrations requises doivent également être qualifiées en conditions représentatives et autorisées. Une preuve simulée reste utile et identifiée comme telle.

Le verdict porte sur une révision identifiable. Le QC d’implémentation est indépendant de l’auteur de la correction et examine la baseline avant de reprendre les conclusions de l’Implementer. L’indépendance se démontre par un contexte distinct, des constats reliés aux sources et des vérifications propres lorsque possibles. Le [contrôleur de journal et son format](../tools/implementation-gate.md) aide à appliquer les décisions de la boucle sur des données de revue. Le responsable d’implémentation reste responsable de l’indépendance de la revue, de la pertinence des preuves et de la décision de clôture.

Le rapport final énonce séparément la conformité architecturale, la qualification technique et la préparation à la production. Une version peut être candidate à une mise en service lorsqu’elle couvre les obligations et satisfait les critères approuvés avec des preuves réelles, et qu’une revue indépendante sur cette révision confirme ce résultat. L’autorisation effective de déployer revient à l’autorité désignée.
