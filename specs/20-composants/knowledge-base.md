# Knowhere — Composant Knowledge Base

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.2  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `20-composants/agent` v0.2  
**Identifiant du concept :** `knowledge-base`

---

## 1. Définition normative

Une **Knowledge Base** représente une source organisée de connaissances de référence qu'un système agentique peut consulter pour comprendre un domaine, répondre à une question ou prendre une décision.

Exemples :

- procédures internes ;
- documentation technique ;
- contrats ;
- exigences projet ;
- catalogue produit ;
- documentation réglementaire ;
- corpus documentaire métier.

Une Knowledge Base décrit le **rôle architectural de la connaissance**, pas sa technologie de stockage.

---

## 2. Mapping UML

Mapping :

```text
UML::Component + «KnowledgeBase»
```

Justification :

- la Knowledge Base est considérée comme une capacité logique de fourniture de connaissance ;
- elle peut être utilisée par plusieurs Agents ;
- elle peut être implémentée par plusieurs technologies ;
- sa technologie physique peut être modélisée séparément si nécessaire.

**Décision approuvée (`KB-001`) : `KnowledgeBase` étend `UML::Component`.**

---

## 3. Propriétés

### 3.1 `contentScope`

**Type :** `string`  
**Statut :** obligatoire

Décrit le périmètre de connaissance fourni.

Exemples :

```text
Procédures qualité, SOP et standards internes de l'entreprise.
```

```text
Documentation technique officielle du produit.
```

```text
Contrats, spécifications et décisions validées du projet.
```

`contentScope` doit exprimer **ce que la Knowledge Base contient ou couvre**, sans imposer la technologie utilisée pour le stocker ou le rechercher.

---

## 4. Knowledge Base et technologie

Les éléments suivants peuvent être des implémentations ou parties d'une Knowledge Base :

- fichiers ;
- SharePoint ;
- base SQL ;
- moteur de recherche ;
- moteur RAG ;
- Vector Store ;
- API documentaire.

Ils ne définissent pas à eux seuls le concept Knowhere `KnowledgeBase`.

La représentation physique ou logicielle détaillée n'est ajoutée que si elle apporte une valeur architecturale.

---

## 5. Knowledge Base et Memory

La distinction normative est :

```text
Knowledge Base
→ connaissance de référence principalement fournie au système

Memory
→ information principalement acquise ou modifiée pendant l'exécution
```

Une Knowledge Base peut évoluer dans le temps.

Le fait qu'elle soit mise à jour ne la transforme pas automatiquement en Memory.

La question principale est son rôle dans l'architecture.

---

## 6. Relations

Une Knowledge Base peut notamment :

- être consultée par un Agent ;
- être partagée entre plusieurs Agents ;
- dépendre d'un système externe ;
- être alimentée par un processus ou un système source.

La manière exacte dont un Agent y accède peut être directe ou passer par un Tool.

Knowhere ne doit pas imposer l'un des deux modèles sans nécessité.

---

## 7. Validation

### KB-V001 — Métaclasse

`«KnowledgeBase»` s'applique à `UML::Component`.

### KB-V002 — Nom

Le Component doit avoir un nom non vide.

### KB-V003 — Content scope

`contentScope` doit être défini et non vide.

---

## 8. Décisions

### KB-001 — Knowledge Base = UML Component + «KnowledgeBase»

**Statut : APPROUVÉ**

### KB-002 — `contentScope` est obligatoire

**Statut : APPROUVÉ**

### KB-003 — La technologie de stockage n'est pas une propriété du cœur

**Statut : APPROUVÉ**

### KB-004 — Memory et Knowledge Base sont distinguées par leur rôle

**Statut : APPROUVÉ**

---

## 9. Question résolue

### Q-KB-001 — Accès direct ou Tool obligatoire ?

Décision :

**Les deux doivent être possibles.**

Si l'architecture impose un Tool de recherche ou une API intermédiaire, il est représenté.

Sinon, une dépendance logique directe peut suffire à haut niveau.

**Statut : RÉSOLU.**


---

**Fin du document v0.2**
