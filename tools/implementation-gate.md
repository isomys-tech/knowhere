# Journal du contrôle indépendant

La [SOP d’implémentation](../sop/knowhere-implementation-workflow.md) définit les responsabilités et l’usage des preuves. Ce contrôle facultatif vérifie les références et propose la suite de la boucle à partir du journal. Il ne lance aucune action, ne confère aucune permission et ne vérifie pas lui-même le contenu des preuves ou l’identité réelle des participants.

```sh
node tools/implementation-gate.js journal.json
```

Le journal est un JSON de méthode version 1. `baseline` est le SHA-256 du .mdj et `languageVersion` sa version Knowhere. Les candidats sont identifiés par une empreinte complète de 40 ou 64 caractères hexadécimaux minuscules. Les tentatives sont ordonnées de la plus ancienne à la plus récente. Le budget par défaut est de trois corrections après la première revue.

```json
{
  "version": 1,
  "languageVersion": "0.1.0-alpha",
  "baseline": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "maxCorrections": 3,
  "attempts": [
    {
      "candidate": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "implementer": "implementation-1",
      "review": {
        "reviewer": "review-1",
        "candidate": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
        "baseline": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
        "conformity": { "status": "PASS", "evidence": ["preuves/cartographie"] },
        "qualification": { "status": "PARTIAL", "evidence": ["preuves/tests-locaux"] },
        "readiness": { "status": "UNVERIFIED", "evidence": [] },
        "findings": []
      }
    }
  ]
}
```

`conformity` accepte `PASS`, `FAIL` ou `UNVERIFIED`. Les axes `qualification` et `readiness` acceptent aussi `PARTIAL`. Tout `PASS` ou `PARTIAL` cite au moins une preuve. Lorsque la qualification reste `UNVERIFIED`, la suite est `REVIEW` en l’absence de correction ou de blocage. Un résultat qualifié avec des limites doit donc disposer au minimum d’une qualification partielle étayée. Un `FAIL` sans constat démontré renvoie à `REVIEW` sur chacun des trois axes. Complétez cette revue sur le candidat concerné avant d’ajouter une nouvelle tentative au journal. Les preuves peuvent renvoyer à des rapports, des exécutions ou des artefacts versionnés, dont le superviseur vérifie l’accessibilité et la pertinence.

Chaque constat comporte `id`, `kind`, `obligation` et `evidence`. Les valeurs de `kind` sont `implementation`, `test`, `model`, `specification`, `method`, `runtime`, `authorization` et `risk`. Un risque peut être documenté sans preuve d’un défaut. L’identifiant d’un constat conserve sa classe sur tout le journal. Fermez explicitement le constat initial avec le motif et la preuve de réévaluation avant d’ouvrir un constat d’une autre classe sous un nouvel identifiant avec une référence au précédent.

La suite proposée tient compte de tous les constats cumulés. Dans un lot mixte, le QC peut indiquer les constats hors mandat dont dépend chaque défaut technique avec `blockedBy`. Utilisez `"blockedBy": []` lorsque le QC a établi que le défaut peut être corrigé indépendamment du blocage. Sans cette indication en présence d’un blocage, le défaut reste ouvert et hors du lot de correction. La réponse conserve tous les constats ouverts dans `findings`. Pour `CORRECT`, `correctionIds` délimite les défauts techniques que le superviseur peut confier à l’Implementer dans son mandat.

Dans une nouvelle revue, `resolved` cite les identifiants des constats fermés et leurs nouvelles preuves, sous la forme `{"id":"…","evidence":["…"]}`. Un constat antérieur demeure ouvert jusqu’à une résolution explicite, qui cite au moins une référence nouvelle pour ce constat dans le journal. Le QC peut aussi déclarer un progrès partiel avec un item de la même forme sous `progress`. Cet item concerne un constat technique toujours ouvert du lot précédent et cite au moins une nouvelle preuve indépendante. Un nouvel identifiant ou la résolution d’un risque hors lot ne suffit pas à prolonger une correction. Chaque préfixe du journal est évalué. Seul `CORRECT` permet d’ajouter un candidat. Après `REVIEW`, compléter la revue du candidat déjà présent. Après `STOP`, `REPORT` ou `ESCALATE`, toute nouvelle boucle exige un nouveau mandat et un journal qui référence la boucle terminée et reprend les constats non résolus.

| `next` | Suite proposée |
| --- | --- |
| `REVIEW` | Obtenir une revue indépendante de ce candidat ou documenter les preuves manquantes d’un résultat en échec. |
| `CORRECT` | Corriger les constats désignés par `correctionIds` et demander une nouvelle revue sur la nouvelle empreinte. |
| `STOP` | Arrêter la boucle sur budget épuisé ou absence de progrès technique démontré. |
| `ESCALATE` | Soumettre la décision ou le prérequis hors mandat à l’autorité compétente. |
| `REPORT` | Présenter les trois axes, leurs limites et les preuves. Un candidat à la release doit encore être soumis à l’autorité de publication. |

Un journal mal formé provoque un code de sortie 2. Un journal valide produit un verdict JSON et laisse les effets au superviseur.
