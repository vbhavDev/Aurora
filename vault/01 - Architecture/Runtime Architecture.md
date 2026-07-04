---
title: Runtime Architecture
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - architecture
  - runtime
  - core
---

# Runtime Architecture

## Purpose

Describe how the Aurora Runtime manages the lifecycle of workspaces, scenes, plugins, and components at execution time.

## Scope

Covers process model, lifecycle management, and inter-process communication. Does not cover rendering (see [[Rendering Architecture]]).

## Responsibilities

- Bootstrap and initialise the Aurora application
- Manage [[Workspace]] and [[Scene]] lifecycle
- Load and sandbox [[Plugin|Plugins]]
- Route events through the [[Event Bus]]
- Coordinate with the [[Window Manager]]

## Process Model

```mermaid
graph LR
    subgraph Main["Main Process"]
        BOOT[Bootstrap]
        PM[Plugin Manager]
        WM[Window Manager]
        EB[Event Bus]
    end

    subgraph Renderer["Renderer Processes"]
        S1[Scene Renderer 1]
        S2[Scene Renderer 2]
    end

    subgraph Sandbox["Plugin Sandboxes"]
        P1[Plugin A]
        P2[Plugin B]
    end

    BOOT --> PM
    BOOT --> WM
    BOOT --> EB
    PM --> Sandbox
    EB --> Renderer
    EB --> Sandbox
    WM --> Renderer
```

## Key Concepts

### Lifecycle Phases

1. **Boot** — Load configuration, initialise platform bindings
2. **Restore** — Restore last active [[Workspace]] and [[Scene|Scenes]]
3. **Ready** — Runtime is accepting user input and plugin events
4. **Suspend** — Reduce resource usage when desktop is not visible
5. **Shutdown** — Persist state, unload plugins, release resources

### Plugin Loading

[[Plugin|Plugins]] are loaded into isolated sandboxes. The runtime provides a controlled API surface — plugins cannot access the main process directly. See [[Security Model]].

### Event-Driven

All communication between subsystems flows through the [[Event Bus]]. Components, plugins, and the runtime itself are event producers and consumers.

## Future Expansion

- Hot-reload for plugins and components
- Worker thread pool for heavy computation
- Remote debugging protocol

## References

- [[System Architecture]]
- [[Event Bus]]
- [[Plugin]]
- [[Security Model]]
- [[Performance]]
