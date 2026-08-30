---
title: Window Manager
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - window-manager
---

# Window Manager

## Purpose

Coordinate OS-level window layering, anchoring, positioning, and input coordinates mapping.

## Scope

Directly manages canvas placement, overlay settings, screen resolutions, and target displays configurations.

## Responsibilities

- Position workspace canvas screens properly relative to host desktop surfaces.
- Hook into native platforms monitors setup coordinates.
- Route keyboard and mouse inputs to focused layout canvases.

## Core Concepts

- **Desktop Attachment**: Forcing layout windows to stay underneath standard application windows.
- **Monitor Grids Mapping**: Converting coordinates coordinates across multi-display setups.

```mermaid
graph TD
    WM[Window Manager] -->|Queries| OS[Platform OS Config]
    OS -->|Provides resolution| WM
    WM -->|Updates| Canvas[Canvas Coordinates]
```

## Future Expansion

- Coordinated window movements across high-refresh displays.

## References

- [[Platform Layer]]
- [[Layer System]]
