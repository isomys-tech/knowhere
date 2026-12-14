# Knowhere — Mapping Trigger

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3  
**Identifiant sémantique :** `trigger`

---

## 1. Décision de classification

Knowhere **ne définit pas de concept `Trigger` supplémentaire** dans cette version.

UML fournit déjà des mécanismes de déclenchement dans ses diagrammes comportementaux.

StarUML permet notamment d'ajouter des Triggers aux Actions et aux Transitions.

---

## 2. Utilisation

Un déclencheur peut représenter par exemple :

- réception d'une demande ;
- arrivée d'un événement ;
- horaire ;
- signal ;
- changement d'état ;
- événement externe.

Le type exact d'événement doit utiliser le mécanisme UML approprié au diagramme.

---

## 3. Représentation

Un déclencheur est un événement UML (`UML::Event`) :

- attaché aux triggers d'une `Transition` (`45-mappings-uml/state-machine.md`) ;
- ou attaché aux triggers d'une `Action` (`45-mappings-uml/workflow.md`).

L'événement est identifié par son nom.

Son genre UML (`signal`, `call`, `change`, `time`, `anyReceive`) conserve sa sémantique UML.

Un événement d'appel PEUT référencer l'opération attendue.

---

## 4. KISS

Knowhere ne doit pas créer :

```text
«Trigger»
```

uniquement pour avoir un bloc visuel supplémentaire.

Un stéréotype ne sera introduit que si les mécanismes UML existants deviennent insuffisants pour une sémantique agentique récurrente.

---

## 5. Décisions

### TR-001 — Réutiliser les Triggers UML

**Statut : APPROUVÉ**

### TR-002 — Aucun stéréotype Knowhere spécifique dans la première version

**Statut : APPROUVÉ**

---

**Fin du document v0.1**
