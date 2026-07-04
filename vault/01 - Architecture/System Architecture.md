---
title: System Architecture
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - architecture
  - system
  - high-level
---

# System Architecture

## Purpose

Provide a high-level overview of Aurora's system architecture and how its major subsystems interconnect.

## Scope

Covers the top-level architectural layers. Implementation details are deferred to individual subsystem documents.

## Responsibilities

- Define the major layers of the Aurora system
- Establish boundaries between subsystems
- Map technology choices to architectural roles

## Architecture Overview

```mermaid
graph TB
    subgraph User["User Layer"]
        UI[Aurora UI]
        SDK[Aurora SDK]
    end

    subgraph Core["Core Layer"]
        RT[Aurora Runtime]
        WM[Window Manager]
        EB[Event Bus]
        AUTO[Automation Engine]
    end

    subgraph Render["Rendering Layer"]
        REN[Renderer]
        GPU[GPU Pipeline]
        COMP[Compositor]
    end

    subgraph Platform["Platform Layer"]
        WIN[Windows API]
        LIN[Linux API]
        MAC[macOS API]
    end

    UI --> RT
    SDK --> RT
    RT --> WM
    RT --> EB
    RT --> AUTO
    RT --> REN
    REN --> GPU
    GPU --> COMP
    COMP --> Platform
```

## Key Concepts

### Layered Architecture

Aurora follows a strict layered architecture:

1. **User Layer** — [[Aurora SDK]], UI, and developer tools
2. **Core Layer** — [[Runtime Architecture|Aurora Runtime]], [[Event Bus]], [[Window Manager]], [[Automation]]
3. **Rendering Layer** — [[Rendering Architecture|Renderer]] and GPU pipeline
4. **Platform Layer** — [[Platform Layer|OS abstraction]] for Windows, Linux, macOS

### Technology Stack

| Layer | Technology |
|-------|-----------|
| UI / Components | React, TypeScript |
| Runtime | Electron (Main + Renderer processes) |
| Rendering | GPU-accelerated (WebGL / Canvas) |
| Platform | Native Node.js bindings |

## Future Expansion

- Micro-kernel architecture evaluation
- WASM-based plugin runtime
- Headless mode for CI/CD

## References

- [[Domain Model]]
- [[Runtime Architecture]]
- [[Rendering Architecture]]
- [[Platform Layer]]
- [[Architecture Decisions]]
