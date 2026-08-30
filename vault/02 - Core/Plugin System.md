---
title: Plugin System
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - plugin
---

# Plugin System

## Purpose

Expose a secure, decoupled mechanism for developers to expand the execution capabilities of the Aurora runtime.

## Scope

Covers background lifecycle management, capability verification checks, interface setups, and process boundaries.

## Responsibilities

- Load compiled plugin scripts securely during boot processes.
- Restrict plugins from calling native binaries unless explicit permissions are granted.
- Coordinate event registration routes on the [[Event Bus]].

## Core Concepts

- **System Plugin**: A package extending engine logic (e.g. custom metrics adapters, shortcuts monitors) via the [[Plugin SDK]].
- **Worker Isolation**: System plugins run inside dedicated worker threads to prevent main process blockages.

```mermaid
graph LR
    Loader[Plugin System] -->|Verifies Manifest| SEC[Security Model]
    SEC -->|Allowed| WORKER[Spawn Worker Thread]
    WORKER -->|Communicates| EB[Event Bus]
```

## Future Expansion

- WASM runtime compilation support.

## References

- [[Plugin SDK]]
- [[Security Model]]
