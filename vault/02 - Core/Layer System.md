---
title: Layer System
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - layer
---

# Layer System

## Overview

The Layer System controls z-order layout planes mapping, keeping visual components properly placed relative to host OS applications windows.

## Purpose

Manage coordinate overlapping, ensuring that backgrounds remain behind applications while alerts remain visible on top.

## Responsibilities

- Control the placement of rendering canvases across standard desktop heights.
- Enforce clipping constraints on active layers.
- Manage interaction input boundaries definitions.

## Standard Layering Heights

| Layer Plane     | Z-Order Target | Application                                          |
| --------------- | -------------- | ---------------------------------------------------- |
| **Background**  | Bottom         | Static wall, visual shaders, interactive canvases    |
| **Workspace**   | Low-Mid        | Desktop components, system monitors, resource graphs |
| **HUD / Alert** | Top            | Quick launchers, system notifications, media popups  |

```
+------------------------------------------+
|  HUD / Alert Layer (Z-Order: Top)        |
|  +------------------------------------+  |
|  |  Workspace Layer (Z-Order: Mid)    |  |
|  |  +------------------------------+  |  |
|  |  | Background Layer (Bottom)    |  |  |
|  |  +------------------------------+  |  |
|  +------------------------------------+  |
+------------------------------------------+
```

## Future Expansion

- High dynamic range layer compositing pipelines support.

## Related Notes

- [[Scene System]]
- [[Rendering Architecture]]
- [[Window Manager]]
