# Procédure d’implémentation des systèmes Knowhere

**Version de la procédure** `1.0` · **Langage compatible** `0.1.0-alpha.2` et `0.1.0-alpha`

Cette procédure s’applique après le [handoff de modélisation](knowhere-modelling-workflow.md#12-handoff-vers-limplementation-ai). Elle applique le [contrat d’implémentation v1](implementation-contract-v1.md) et relie un modèle validé à une version candidate vérifiée.

## Handoff et contrôle de la baseline

Le concepteur remet le `.mdj` validé, sa version Knowhere, les résultats de validation, les arbitrages approuvés, les critères métier et les restrictions de la mission. Le responsable d’implémentation identifie l’autorité qui peut approuver la construction et celles qui peuvent autoriser les effets externes. Il établit le périmètre, la destination envisagée et les accès disponibles. Le Development Provider et le Target Runtime restent deux paramètres distincts.

L’Implementer lit la version et les constats de validation, calcule le SHA-256 des octets et conserve la référence de la révision des [spécifications](../specs/) et du [Manuel IA](../ai-manual/fr/README.md). Il lit le modèle et peut s’aider de l’inspecteur. Un échec de version ou une erreur non résolue bloque la conformité. Chaque avertissement doit être examiné et les écarts connus documentés.

```sh
sha256sum chemin/vers/modele.mdj
node staruml-extension/tools/mdj-inspect.js --qualify chemin/vers/modele.mdj
```

Retenir une révision de l’inspecteur qui prend en charge le langage déclaré et PR-004 si le modèle contient un contrat d’entrée actif. Exiger `qualification.accepted: true`, relever la version déclarée et examiner `validation`. Un ancien lecteur peut sortir avec le code `0` malgré `VR-V002` et omettre le contrat. Une incompatibilité ou une preuve de qualification manquante bloque le handoff concerné.

## Phase A — Analyse en lecture seule

Le responsable d’implémentation confie l’analyse à l’Implementer. Celui-ci travaille sans modifier le modèle ni la destination, sans provisionner de service ou lancer d’effet externe. Le rapport contient les éléments suivants.

1. **Baseline et obligations.** Décrire la frontière, les Agents et Humans, les Models, Tools, Skills, Policies, Knowledge Bases, Memories, contraintes de déploiement, Activities et interactions pertinents. Distinguer les exigences, les préférences et la liberté technique. Relever les interactions libres, les déclencheurs, les rôles et les autorités qui gouvernent les workflows contraints.
2. **Architecture et choix du runtime.** Justifier le Target Runtime indépendamment du Development Provider. Respecter les contraintes de runtime du modèle. Comparer les solutions réalistes et les possibilités de réemploi ou de construction. Décrire le traitement des accès, des décisions, des sorties et des gardes. Signaler les incompatibilités et arbitrages, sans modifier la baseline.
3. **Plan complet de livraison.** Découper en tranches testables jusqu’à une version exploitable en production. Couvrir les intégrations réelles, les vrais Models, les preuves, la sécurité, l’interruption, la reprise, l’observabilité et l’exploitation proportionnées au système. Une tranche avec doubles prépare la qualification réelle. Un périmètre réduit doit être explicitement autorisé.
4. **Traçabilité et qualification.** Relier chaque obligation connue à une réalisation envisagée et à une preuve attendue. Définir les scénarios mesurables, prérequis, droits et risques. Identifier les décisions techniques libres et les questions qui relèvent d’une autorité humaine. Le plan prévoit aussi un QC indépendant et des preuves de requalification.

Le responsable d’implémentation revoit le rapport contre la baseline. Le verdict **READY** indique un plan réalisable et des décisions applicables connues. **READY WITH ASSUMPTIONS** indique des hypothèses ou prérequis décrits avec les travaux qui peuvent avancer et la condition qui bloque les autres. **BLOCKED** indique qu’une condition indispensable empêche d’engager le périmètre prévu en sécurité ou en conformité. Avant la Phase B, enregistrer une approbation explicite liée à la baseline, à la version du plan, à la destination et au périmètre autorisé. Un verdict de Phase A ne constitue pas cette approbation.

## Phase B — Construction et vérification

### Préparer et livrer une révision candidate

Le responsable d’implémentation vérifie l’approbation, la baseline et les droits à la destination. Il délègue à l’Implementer la réalisation dans un espace isolé. Identifier séparément le système développé et tout produit sur lequel il opérera. Consigner l’état initial et préserver les changements préexistants.

Construire par tranches fonctionnelles. Implémenter les Agents et leurs interactions libres, les workflows contraints, Tools, MCP, Skills, Prompts, Rules et mécanismes de connaissance réellement nécessaires. Appliquer le contrat aux sorties et gardes ainsi qu’aux frontières d’autorisation, d’interruption et de reprise. Réutiliser les mécanismes fiables disponibles. Documenter les écarts et décisions techniques au fil du travail. Une décision architecturale ou une nouvelle permission doit être obtenue avant l’action concernée. Les travaux indépendants peuvent avancer.

Tester chaque tranche puis une révision intégrée identifiable. Exécuter les tests logiciels, agentiques, d’intégration et de bout en bout pertinents. Distinguer contrôles simulés et qualification avec les Models et services réels autorisés. Fournir l’inventaire d’obligations, la révision et la configuration identifiées, les commandes, les résultats et les limitations. Par exemple, relever un test d’échec métier et un test séparé de panne entre effet externe et enregistrement du reçu.

### Quality Gate indépendant

Le responsable d’implémentation confie à un relecteur indépendant une revue en lecture seule dans un contexte distinct de l’Implementer. La demande contient le modèle, son empreinte, les spécifications compatibles, les arbitrages approuvés, la révision candidate et les contraintes de sécurité et d’exécution. Le relecteur établit ses obligations et contrôles à partir de la baseline avant de lire les hypothèses, le plan ou le bilan de l’auteur. Il peut ensuite les comparer à ses propres constats. Si une compétence d’exécution technique est nécessaire, le responsable d’implémentation réalise les contrôles correspondants ou les confie à un spécialiste qui n’a pas écrit la partie examinée. Si une revue indépendante n’est pas réalisable, le rapport final la signale comme manquante.

Rejouer le contrôle de qualification de la baseline avec des références compatibles et vérifier la preuve de lecture des contrats PR-004 applicables. Vérifier responsabilités, permissions, approbations, Policies, résultat et portée de chaque garde, interactions entre Activities et comportements libres. Examiner les preuves et les scénarios non nominaux, la reprise et les effets externes. Vérifier la révision et la configuration exactes. Exécuter les contrôles autorisés ou fournir un scénario reproductible et le niveau de preuve obtenu. Un test de l’Implementer reste une preuve utile à confronter à la baseline et aux contrôles indépendants.

Pour chaque constat, consigner un identifiant stable, la révision, l’obligation et sa source, l’observation attendue, l’observation obtenue, la preuve et l’impact. Classer le constat comme défaut d’implémentation, lacune de test, ambiguïté du modèle, défaut des spécifications, insuffisance de la méthode ou limitation du runtime ou de l’environnement. Un risque plausible sans preuve suffisante reste un risque ou une hypothèse. Documenter séparément les obligations non testées.

#### Qualification opérationnelle de bout en bout

Pour chaque catégorie de parcours représentatif qui doit progresser de façon autonome, le QC indépendant exige une preuve d’exécution depuis l’interface normale d’exploitation livrée. Il identifie les déclencheurs, les responsabilités et les interventions attendues à partir de la baseline. Sur la révision candidate, il vérifie que le système effectue lui-même les activités dont il est responsable et atteint le résultat attendu, une attente justifiée ou un blocage explicitement identifié. Une attente ou un blocage vaut résultat conforme uniquement si les conditions du parcours le justifient.

Le banc de test peut déclencher le parcours par cette interface, observer son exécution et fournir les entrées externes prévues par le modèle. Toute intervention humaine respecte le rôle, l’autorité et la portée de la décision modélisée. Signaler toute entrée simulée. La simulation d’une décision peut tester une branche du parcours. Pour vérifier l’exercice de l’autorité humaine, une personne habilitée dans le contexte de l’essai prend la décision via l’interface livrée. Quand le parcours le prévoit, le QC vérifie que le système reprend après cette décision. Lorsque la reprise après redémarrage s’applique, le QC vérifie que le système retrouve une progression conforme aux obligations du parcours.

Une succession de transitions commandées par un helper qui se substitue à la coordination du système est insuffisante pour établir l’autonomie. Les appels techniques peuvent servir au diagnostic. La preuve d’autonomie doit provenir d’un parcours qui satisfait les conditions ci-dessus. En cas d’absence de progression, le QC distingue une attente légitime, un déclencheur externe requis par le modèle, une condition non satisfaite, une panne ou un défaut de progression. Si les observations ne permettent pas d’établir la cause, le QC indique cette limite.

Pour chaque parcours, conserver une trace qui relie le déclencheur initial et son interface, les actions exécutées par le système, les interventions externes réellement nécessaires et leurs acteurs, les attentes et leurs justifications, les reprises observées et le résultat final. Pour chaque transition significative, notamment lors des reprises, identifier le déclencheur et l’acteur effectifs. Indiquer dans le rapport QC les catégories couvertes, le résultat de chaque contrôle, les preuves, les écarts et les limites. Justifier tout cas non applicable. Si la trace établit que le système reste immobile alors que les conditions de progression sont réunies, consigner le défaut. Une preuve absente ou insuffisante laisse l’autonomie non vérifiée sur le parcours concerné. Restituer les écarts démontrés et les obligations non vérifiées sur les axes concernés du verdict. Réserver le `PASS` de qualification technique à un candidat qui satisfait ce contrôle pour chaque catégorie applicable.

### Correction autonome et requalification

1. Le responsable d’implémentation vérifie les constats et confie à l’Implementer les défauts techniques démontrés qui relèvent de son mandat. Il adresse les décisions architecturales, modifications de baseline ou autorisations nouvelles à l’autorité compétente. Chaque correction reprend les identifiants de constat.
2. L’Implementer corrige, relance les contrôles affectés et les régressions pertinentes, puis livre une nouvelle révision avec son différentiel et ses preuves.
3. Le QC indépendant vérifie la correction sur cette nouvelle révision. Il réévalue les interactions et effets éventuellement affectés. Il clôt chaque constat sur preuve ou le conserve ouvert avec son motif.
4. Poursuivre tant qu’un défaut démontré est corrigible dans le mandat et qu’un progrès reste observable. Prévoir au plus trois cycles de correction par défaut. Arrêter plus tôt si les défauts sont résolus, si la nouvelle révision et les preuves n’apportent aucun progrès vérifiable ou si une dépendance indispensable sort du mandat. Consigner la raison de l’arrêt et les limitations résiduelles. Une enveloppe de correction différente peut être convenue dans le mandat.

Le [contrôleur de journal et son format](../tools/implementation-gate.md) peut calculer l’issue de boucle à partir des revues et des preuves déclarées, avec `node tools/implementation-gate.js chemin/vers/journal.json`. Il peut signaler une revue à réaliser, une correction à faire, un blocage, une qualification limitée ou une version candidate. Ces indications sont des états de procédure Knowhere et ne dictent pas les états du système modélisé. Un résultat du contrôleur ne vaut preuve que pour les données qu’il a contrôlées. Le responsable d’implémentation valide les faits et maintient les approbations applicables.

### Verdict et passage à l’exploitation

Le responsable d’implémentation livre la baseline, la version candidate exacte, le dossier de traçabilité, les rapports QC, corrections, résultats de requalification, autorisations et limites. Présenter trois axes indépendants **conformité architecturale**, **qualification technique** et **préparation à la production**. Le journal représente la conformité par `PASS`, `FAIL` ou `UNVERIFIED`, et les deux autres axes acceptent aussi `PARTIAL`. Un candidat est déclaré **PRODUCTION READY** uniquement lorsque tous les critères applicables sont démontrés. Sinon, indiquer ce qui est qualifié avec des limites, en correction, en attente de revue ou bloqué. La mise en service reste une décision distincte de l’autorité désignée.

Mesurer les obligations satisfaites, non satisfaites et non vérifiées, les défauts établis par le QC, les défauts corrigés dans le mandat, les cycles, les interventions humaines supplémentaires, les ambiguïtés et les limites restantes. Compter séparément les approbations obligatoires. Pour qualifier la méthode, reconstruire le cas de référence en espace isolé à partir de sa baseline et des décisions approuvées, sans fournir le code précédent à l’Implementer. Le QC peut l’utiliser pour établir des régressions après sa première lecture indépendante. Un résultat sur un seul modèle reste une observation sur ce cas.

Conserver les écarts jusqu’à leur résolution. Les défauts de code et de tests reviennent à l’Implementer, les ambiguïtés du modèle à son autorité, les défauts ou ambiguïtés de sémantique aux mainteneurs du langage, les lacunes de méthode au responsable de la méthode et les limitations de runtime au responsable technique du choix. Suivre ces sujets dans le dossier du projet et dans la référence de suivi Knowhere lorsqu’ils concernent l’écosystème.
