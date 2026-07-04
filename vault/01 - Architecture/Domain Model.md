---
title: Domain Model
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - architecture
  - domain
  - model
---

# Domain Model

## Purpose

Define the core domain entities and their relationships within Aurora.

## Scope

Covers the conceptual model — not database schemas or class hierarchies.

## Responsibilities

- Establish the canonical entities that make up Aurora
- Define relationships and cardinalities
- Provide a shared language for all documentation (see [[Glossary]])

## Domain Diagram

```mermaid
erDiagram
    Workspace ||--o{ Scene : contains
    Scene ||--o{ Layer : contains
    Layer ||--o{ DesktopComponent : hosts
    Workspace ||--o| Theme : uses
    DesktopComponent ||--o| Theme : "styled by"
    Plugin ||--o{ DesktopComponent : provides
    Plugin ||--o{ Automation : provides
    Workspace ||--o{ Plugin : loads
    ExperiencePack ||--|| Workspace : bundles
    ExperiencePack ||--o| Theme : includes
```

## Key Concepts

### Core Entities

| Entity | Description | See |
|--------|-------------|-----|
| [[Workspace]] | Top-level container for a desktop experience | [[Workspace]] |
| [[Scene]] | A visual composition within a workspace | [[Scene]] |
| [[Layer]] | A rendering plane within a scene | [[Layer]] |
| [[Desktop Component]] | An interactive element on a layer | [[Desktop Component]] |
| [[Theme]] | Design token collection for styling | [[Theme]] |
| [[Plugin]] | Extension module adding capabilities | [[Plugin]] |
| [[Automation]] | Event-driven workflow rules | [[Automation]] |
| Experience Pack | A shareable workspace bundle | [[Glossary]] |

### Relationships

- A **Workspace** contains one or more **Scenes**
- A **Scene** contains one or more **Layers**
- A **Layer** hosts zero or more **Desktop Components**
- A **Plugin** can provide both **Desktop Components** and **Automations**
- A **Theme** styles a **Workspace** and its descendants

## Future Expansion

- User and permissions model
- Versioning and migration model
- Dependency graph between plugins

## References

- [[Glossary]]
- [[System Architecture]]
- [[Runtime Architecture]]
