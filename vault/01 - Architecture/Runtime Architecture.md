---
title: Runtime Architecture
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - architecture
  - runtime
---

# Runtime Architecture

## Overview

The Runtime Architecture coordinates desktop experiences. It sits on top of the [[Kernel Architecture|Kernel]] and translates core infrastructure events into visual configurations.

## Purpose

Manage the state of visual entities, handle layouts configurations, and coordinate interactive transitions on the desktop surface.

## Responsibilities

- Control workspaces layouts configuration and scenes switches.
- Orchestrate layers z-ordering and component lifecycles.
- Manage desktop windows layout configurations.
- Resolve themes token updates and dynamic layouts switches.

## Architecture

The Runtime registers visual managers with the Kernel's Service Registry. It tracks the state tree of all active workspaces and compiles layouts specifications for the [[Rendering Architecture|Renderer]].

```mermaid
graph TD
    RUN[Runtime Core] --> WS[Workspace Manager]
    RUN --> SC[Scene Manager]
    RUN --> LY[Layer Manager]
    RUN --> COMP[Desktop Component Manager]
    WS -->|Compiles Layout Spec| REND[Aurora Renderer]
```

## Core Concepts

- **Workspace State Tree**: The immutable data representation of active desktop scenes.
- **Manager Decoupling**: Each manager coordinates its own lifecycle event transitions.

## Future Expansion

- Support for automated scene hot-swapping under high GPU load.

## Related Notes

- [[Runtime]]
- [[System Architecture]]
- [[Workspace System]]
- [[Scene System]]
