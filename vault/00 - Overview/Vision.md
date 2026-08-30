---
title: Vision
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - overview
  - vision
---

# Vision

## Overview

Aurora is a modular, high-performance cross-platform Desktop UI Engine. It is designed to act like a game engine for desktop interfaces, enabling developers to build customizable desktop experiences using modern web technologies while running on a native runtime environment.

## Purpose

The primary purpose of Aurora is to provide an extensible and high-performance alternative to traditional desktop UI overlays. By separating system management from visual presentation, Aurora allows developers to construct modular, pluggable user interfaces that integrate directly with the target host operating system.

## Responsibilities

- Establish a decoupled foundation separating low-level systems logic from visual components.
- Enforce rendering consistency across Windows, Linux, and macOS.
- Enable full extensibility where components, plugins, themes, and managers are replaceable.

## Architecture

Aurora uses a strictly layered structure. The low-level execution logic is managed by the [[Kernel]], which powers the [[Runtime]]. The visual outputs are routed to a dedicated, decoupled [[Rendering Architecture|Aurora Renderer]], which accesses the host system via the [[Platform Layer]].

```mermaid
graph TD
    UI[Desktop Experiences] -->|SDK Binding| SDK[Aurora SDK]
    SDK -->|Logical Loop| RUN[Aurora Runtime]
    RUN -->|Core Services| KERN[Aurora Kernel]
    RUN -->|Paint Commands| REND[Aurora Renderer]
    KERN -->|Hardware Abstracts| PLAT[Platform Layer]
    REND -->|GPU Surfaces| PLAT
```

## Core Concepts

- **Game Engine Paradigm**: Experiences are drawn directly onto desktop layers via a specialized render loop rather than standard platform UI frames.
- **Extreme Composability**: Every module, plugin, event router, and renderer engine can be replaced or extended.

## Future Expansion

- Integration of remote orchestration systems for visual experience testing.

## Related Notes

- [[Project Goals]]
- [[Aurora Philosophy]]
- [[System Architecture]]
