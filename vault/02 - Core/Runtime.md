---
title: Runtime
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - runtime
---

# Runtime

## Overview

The Runtime coordinates the high-level desktop layout experience of Aurora. It acts as the bridge connecting the low-level [[Kernel]] services to visual layouts.

## Purpose

Orchestrate active visual sessions, maintain workspace configurations, coordinate active transition animations, and enforce components lifecycles.

## Responsibilities

- Start, stop, and switch user [[Workspace System|Workspaces]].
- Map components layouts inside target [[Scene System|Scenes]].
- Dispatch styling updates down to the [[Theme System]].
- Direct window coordinates mapping inside the [[Window Manager]].

## Core Concepts

- **Layout Lifecycle Coordination**: The pipeline managing when component rendering containers are mounted, updated, or garbage collected.
- **State Composition**: Translating configurations database values into live coordinates maps.

```mermaid
graph LR
    Kernel[Kernel Event] -->|Trigger| RUN[Runtime]
    RUN -->|Update Coordinates| WM[Window Manager]
    RUN -->|Flush Layout| REND[Aurora Renderer]
```

## Future Expansion

- Dynamic layouts adaptations for multi-monitor setups.

## Related Notes

- [[Runtime Architecture]]
- [[Kernel]]
- [[Workspace System]]
