# Knowhere — Pattern Human Approval

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.2  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `20-composants/agent` v0.2 ; `25-acteurs/human` v0.1  
**Identifiant du pattern :** `human-approval`

---

## 1. Décision de classification

**Human Approval n'est pas défini comme un composant Knowhere.**

Le besoin décrit une règle comportementale :

> l'exécution ne peut pas franchir un point donné sans une décision humaine.

Créer un composant `HumanApproval` uniquement pour représenter cette règle ajouterait une abstraction alors qu'UML dispose déjà de mécanismes adaptés.

Cette décision applique directement KISS et la règle de réutilisation UML.

---

## 2. Représentation principale

Le mécanisme privilégié est comportemental.

Selon le niveau de détail, une approbation humaine peut être représentée au moyen :

- d'un **Actor `«Human»`** représentant la personne ou le rôle humain ;
- d'un **Activity Diagram** représentant la demande, la décision et la suite du workflow ;
- d'une décision ou d'une contrainte précisant que l'approbation est obligatoire avant continuation.

Exemple conceptuel :

```text
Agent
  ↓
Demander approbation
  ↓
Human Actor
  ↓
[approved]  → continuer
[rejected]  → arrêter / corriger
```

La notation exacte doit rester UML plutôt que devenir une syntaxe graphique Knowhere parallèle.

---

## 3. Contrainte architecturale

À haut niveau, un projet peut exprimer une contrainte telle que :

```text
Toute dépense supérieure à 1 000 EUR DOIT être approuvée par un humain.
```

Cette contrainte fait partie du cahier des charges même si le workflow détaillé n'est pas représenté.

L'IA d'implémentation doit alors mettre en place un mécanisme garantissant cette approbation.

---

## 4. Rôle humain

Knowhere distingue explicitement un rôle humain au moyen du stéréotype :

```text
UML::Actor + «Human»
```

Le stéréotype ne remplace pas `Actor`.

Il rend explicite, pour l'utilisateur et pour l'IA d'implémentation, que cet acteur représente une personne ou un rôle humain.

---

## 5. Validation

### HA-V001 — Pas de composant artificiel

Un modèle ne doit pas nécessiter un Component `HumanApproval` pour représenter une approbation.

### HA-V002 — Approbation obligatoire

Lorsqu'une contrainte d'approbation est définie, le comportement détaillé ne doit pas permettre de contourner cette contrainte.

---

## 6. Décisions

### HA-001 — Human Approval est un pattern, pas un composant

**Statut : APPROUVÉ**

### HA-002 — UML Actor + comportement UML sont privilégiés

**Statut : APPROUVÉ**

### HA-003 — Une contrainte peut suffire à haut niveau

Le workflow détaillé n'est pas obligatoire si l'exigence normative est déjà suffisamment explicite.

**Statut : APPROUVÉ**

---

## 7. Question résolue

### Q-HA-001 — Faut-il un stéréotype `«Human»` sur Actor ?

Décision :

**Oui.**

Le stéréotype `«Human»` rend la lecture du modèle plus explicite pour l'utilisateur et fournit une distinction sémantique déterministe entre un acteur humain et d'autres acteurs.

Il reste volontairement léger et n'ajoute aucune propriété obligatoire.

**Statut : RÉSOLU.**

---

**Fin du document v0.2**
