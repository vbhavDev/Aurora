---
title: Rendering Architecture
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - architecture
  - rendering
  - gpu
---

# Rendering Architecture

## Purpose

Describe how Aurora renders [[Scene|Scenes]], [[Layer|Layers]], and [[Desktop Component|Desktop Components]] onto the desktop surface using GPU acceleration.

## Scope

Covers the rendering pipeline, compositing strategy, and performance targets. Does not cover UI framework details.

## Responsibilities

- Composite [[Layer|Layers]] in correct z-order
- Render [[Desktop Component|Desktop Components]] at 60 FPS
- Manage GPU resources efficiently
- Support animations and transitions (see [[Motion Design]])

## Rendering Pipeline

```mermaid
graph LR
    SCENE[Scene Graph] --> LAYOUT[Layout Pass]
    LAYOUT --> PAINT[Paint Pass]
    PAINT --> COMPOSITE[Compositing]
    COMPOSITE --> GPU[GPU Submission]
    GPU --> DISPLAY[Desktop Surface]
```

## Key Concepts

### Scene Graph

Each [[Scene]] maintains a tree of [[Layer|Layers]] and [[Desktop Component|Desktop Components]]. The renderer traverses this graph every frame to determine what needs to be painted.

### Layer Compositing

[[Layer|Layers]] are composited in z-order. Each layer may have its own rendering context, enabling independent update rates and blending modes.

### GPU Acceleration

Aurora uses WebGL / GPU APIs to offload compositing and effects to the graphics card. This keeps the main thread free for logic and interaction handling.

### Performance Targets

| Metric | Target |
|--------|--------|
| Frame rate | 60 FPS |
| Frame budget | < 16ms |
| GPU memory | < 256 MB baseline |
| Paint regions | Dirty-rect only |

### Animation

Animations are driven by a requestAnimationFrame loop with easing functions managed by the [[Theme]] motion tokens. See [[Motion Design]].

## Future Expansion

- Vulkan / Metal backends for native rendering
- Multi-monitor compositing
- HDR and wide colour gamut support
- Variable refresh rate (VRR) support

## References

- [[System Architecture]]
- [[Performance]]
- [[Layer]]
- [[Scene]]
- [[Motion Design]]
