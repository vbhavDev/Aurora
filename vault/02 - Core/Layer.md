---
title: Layer
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - layer
  - rendering
---

# Layer

## Purpose

Define Layers as rendering and interaction planes within a [[Scene]].

## Scope

Covers Layer types, z-ordering, and compositing. GPU details are in [[Rendering Architecture]].

## Responsibilities

- Provide z-ordered rendering surfaces within a [[Scene]]
- Route input events to the correct [[Desktop Component|Desktop Components]]
- Enable independent update rates and blending modes
- Support transparency and compositing effects

## Key Concepts

### Layer Stack

Layers are composited bottom-to-top within a [[Scene]]:

| Order | Layer | Purpose |
|-------|-------|---------|
| 0 | Background | Wallpapers, ambient visuals |
| 1 | Content | Primary [[Desktop Component|Desktop Components]] |
| 2 | Overlay | Floating panels, notifications |
| 3 | HUD | Always-on-top indicators |

### Layer Properties

- **Opacity** — Controls layer transparency
- **Blend Mode** — How this layer composites with layers below
- **Input Passthrough** — Whether input events pass through to lower layers
- **Update Rate** — Independent refresh rate (e.g., background at 30 FPS, content at 60 FPS)

### Compositing

```mermaid
graph BT
    BG[Background Layer] --> COMP[Compositor]
    CT[Content Layer] --> COMP
    OV[Overlay Layer] --> COMP
    HUD[HUD Layer] --> COMP
    COMP --> DISPLAY[Desktop Surface]
```

The [[Rendering Architecture|Renderer]] composites all layers into the final desktop surface. Dirty-rect tracking ensures only changed regions are repainted.

## Internal Links

- [[Scene]] — Parent container
- [[Desktop Component]] — Elements hosted on this layer
- [[Rendering Architecture]] — Compositing pipeline

## Future Expansion

- Custom layer types via [[Plugin SDK]]
- 3D layer support
- Layer-level post-processing effects

## References

- [[Scene]]
- [[Rendering Architecture]]
- [[Domain Model]]
