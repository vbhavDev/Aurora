---
title: Scene
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - scene
  - composition
---

# Scene

## Purpose

Define the Scene as the fundamental unit of visual composition within a [[Workspace]].

## Scope

Covers Scene structure, transitions, and lifecycle. Rendering details are in [[Rendering Architecture]].

## Responsibilities

- Organise [[Layer|Layers]] and [[Desktop Component|Desktop Components]] into a spatial layout
- Define transitions between scenes
- Manage scene-level state
- Support activation and suspension

## Key Concepts

### Scene Composition

```mermaid
graph TD
    SC[Scene] --> L1[Layer: Background]
    SC --> L2[Layer: Content]
    SC --> L3[Layer: Overlay]
    SC --> L4[Layer: HUD]
    L2 --> C1[Desktop Component]
    L2 --> C2[Desktop Component]
    L3 --> C3[Desktop Component]
```

A Scene is a vertical stack of [[Layer|Layers]]. Each Layer hosts zero or more [[Desktop Component|Desktop Components]]. Layers control z-ordering and input routing.

### Scene Transitions

Users can switch between Scenes within a [[Workspace]]. Transitions are animated using the active [[Theme]]'s motion tokens. See [[Motion Design]].

### Scene Lifecycle

1. **Created** — Scene graph is constructed
2. **Mounted** — Layers and components are rendered
3. **Active** — Scene is visible and interactive
4. **Suspended** — Scene is not visible; resources are reduced
5. **Destroyed** — Scene is removed from the workspace

### AI Generation

[[Aurora AI]] can generate complete Scenes from natural language descriptions. See [[Scene Generation]].

## Internal Links

- [[Workspace]] — Parent container
- [[Layer]] — Rendering planes within this scene
- [[Desktop Component]] — Elements hosted on layers

## Future Expansion

- Scene presets and marketplace sharing
- Multi-monitor scene spanning
- Scene-level automation triggers

## References

- [[Domain Model]]
- [[Rendering Architecture]]
- [[Scene Generation]]
