---
title: Workspace
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - workspace
  - container
---

# Workspace

## Purpose

Define the Workspace as the top-level container for a complete desktop experience in Aurora.

## Scope

Covers the Workspace concept, its contents, and lifecycle. Does not cover visual composition (see [[Scene]]).

## Responsibilities

- Serve as the root container for all user-facing content
- Manage a collection of [[Scene|Scenes]]
- Hold references to active [[Plugin|Plugins]] and [[Theme]]
- Persist and restore state across sessions
- Enable sharing as an [[Glossary#Experience Pack|Experience Pack]]

## Key Concepts

### Workspace Structure

```mermaid
graph TD
    WS[Workspace] --> S1[Scene: Desktop]
    WS --> S2[Scene: Focus Mode]
    WS --> S3[Scene: Gaming]
    WS --> TH[Theme]
    WS --> PL[Plugins]
    WS --> CFG[Configuration]
```

### Single Active Workspace

At any given time, Aurora runs **one active Workspace**. Users can switch between workspaces, and the [[Runtime Architecture|Aurora Runtime]] handles teardown and restoration.

### Workspace Manifest

Each Workspace is described by a manifest file that declares its [[Scene|Scenes]], [[Plugin|Plugins]], [[Theme]], and configuration. See [[Package Format]].

### State Persistence

Workspace state — including active [[Scene]], component positions, and user preferences — is persisted locally and optionally synchronised via [[Aurora Cloud]].

## Internal Links

- [[Scene]] — Visual compositions within this workspace
- [[Theme]] — Active theme applied to this workspace
- [[Plugin]] — Extensions loaded by this workspace
- [[Domain Model]] — Entity relationships

## Future Expansion

- Multi-workspace support (quick switch)
- Workspace templates
- Collaborative workspaces via [[Aurora Cloud]]

## References

- [[Domain Model]]
- [[Runtime Architecture]]
- [[Package Format]]
- [[Sync]]
