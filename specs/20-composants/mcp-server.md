# Knowhere — Composant MCP Server

**Statut :** Alpha — approuvé pour Knowhere 0.1.0-alpha, à l'exception des éléments explicitement marqués « proposé »  
**Version :** 0.1  
**Langue de référence :** Français  
**Dépend de :** `00-specification-generale` v0.3 ; `10-metamodele` v0.3 ; `20-composants/tool` v0.2  
**Identifiant du concept :** `mcp-server`

---

## 1. Définition normative

Un **MCP Server** représente un composant qui expose des capacités selon le protocole Model Context Protocol (MCP).

`MCPServer` est volontairement un concept **technologique**.

Il n'est utilisé que lorsque l'architecte souhaite explicitement imposer ou documenter MCP dans l'architecture.

Si le protocole d'intégration est laissé libre, il n'est pas nécessaire de créer un MCP Server dans le modèle.

---

## 2. Mapping UML

Mapping :

```text
UML::Component + «MCPServer»
```

Justification :

- un MCP Server est un composant logiciel identifiable ;
- il peut fournir plusieurs Tools ;
- il peut dépendre de systèmes externes ;
- il peut faire l'objet d'un déploiement spécifique.

**Décision approuvée (`MCP-001`) : `MCPServer` étend `UML::Component`.**

---

## 3. Propriétés

Aucune propriété obligatoire supplémentaire n'est proposée dans le cœur du concept.

Des informations telles que :

- transport ;
- endpoint ;
- authentification ;
- timeout ;
- version de protocole ;

relèvent généralement de l'implémentation ou de contraintes projet.

Elles ne doivent être ajoutées au langage générique que si leur utilité architecturale récurrente est démontrée.

---

## 4. Relation avec Tool

Principe (`MCP-003`) :

```text
MCP Server
→ fournit / réalise
Tool
```

Le Tool reste la capacité abstraite.

Le MCP Server est une manière concrète de fournir cette capacité.

Cela permet à l'architecte de remplacer ultérieurement MCP par une autre implémentation sans changer la sémantique du Tool, si aucun choix technologique n'était imposé.

---

## 5. Relation avec Agent

Un Agent peut dépendre :

- directement d'un Tool ;
- et, si le choix technologique doit être visible, du MCP Server qui fournit ce Tool.

Knowhere doit éviter de rendre obligatoire une duplication de relations qui n'apporte aucune information supplémentaire.

Le diagramme doit rester lisible.

---

## 6. Validation

### MCP-V001 — Métaclasse

`«MCPServer»` s'applique à `UML::Component`.

### MCP-V002 — Nom

Le Component doit avoir un nom non vide.

---

## 7. Décisions

### MCP-001 — MCP Server = UML Component + «MCPServer»

**Statut : APPROUVÉ**

### MCP-002 — MCP est optionnel dans le langage

Un Tool n'implique pas automatiquement MCP.

**Statut : APPROUVÉ**

### MCP-003 — Le MCP Server fournit des Tools

**Statut : APPROUVÉ**

### MCP-004 — Pas de propriétés de transport obligatoires

**Statut : APPROUVÉ**

---

**Fin du document v0.1**
