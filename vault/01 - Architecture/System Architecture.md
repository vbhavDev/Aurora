---
title: System Architecture
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - architecture
  - system
---

# System Architecture

## Overview

The architecture of Aurora is built on a clean, layered foundation dividing system coordination, runtime management, rendering, and native platform abstractions.

## Purpose

Define the high-level system layout, process relationships, and integration boundaries for the core components.

## Responsibilities

- Maintain clear boundaries between UI-aware processes and non-UI infrastructure.
- Direct execution pipelines from logic events down to graphic frame scheduling.
- Standardize developer SDK interaction planes.

## Architecture Diagram

```mermaid
graph TD
    subgraph SDK Layer
        SDK[Aurora SDK]
        CLI[Aurora CLI]
    end
    subgraph UI Layer
        RUN[Aurora Runtime]
        REND[Aurora Renderer]
    end
    subgraph Core Layer
        KERN[Aurora Kernel]
        PLAT[Platform Layer]
    end
    SDK -->|Queries state| RUN
    RUN -->|Uses system infrastructure| KERN
    RUN -->|Dispatches draw calls| REND
    KERN -->|Bridges OS resources| PLAT
    REND -->|GPU canvas outputs| PLAT
```

## Core Concepts

- **Layered Decoupling**: Subsystems only talk to neighboring layers using abstract interfaces.
- **Process Isolation**: The renderer canvas executes isolated from core event logic processing loops.

## Future Expansion

- Integration of remote profiling hooks.

## Related Notes

- [[Kernel Architecture]]
- [[Runtime Architecture]]
- [[Rendering Architecture]]
- [[Platform Layer]]
