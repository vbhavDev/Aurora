---
title: Window Manager
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - window
  - platform
---

# Window Manager

## Purpose

Define the Window Manager that orchestrates Aurora's desktop surfaces and integrates with the native OS window system.

## Scope

Covers window creation, positioning, and multi-monitor support. Platform-specific details are in [[Platform Layer]].

## Responsibilities

- Create and manage desktop overlay windows
- Handle multi-monitor detection and layout
- Integrate with native taskbar, tray, and dock
- Manage window focus and click-through behaviour
- Coordinate with the [[Rendering Architecture|Renderer]] for surface assignment

## Key Concepts

### Desktop Surface Model

```mermaid
graph TD
    WM[Window Manager] --> M1[Monitor 1]
    WM --> M2[Monitor 2]
    M1 --> W1[Desktop Window]
    M2 --> W2[Desktop Window]
    W1 --> S1[Scene Renderer]
    W2 --> S2[Scene Renderer]
```

Aurora creates transparent, borderless windows that sit on the desktop layer. Each monitor gets its own window, and each window hosts a [[Scene]] renderer.

### Click-Through

The Window Manager supports regions that pass input events through to the OS desktop beneath. This allows Aurora to overlay content without blocking normal desktop interaction.

### Multi-Monitor

Aurora detects monitor configuration changes and automatically adjusts window positions and [[Scene]] layouts. Each monitor can display a different scene or a spanned scene.

### Integration Points

| Feature | Platform | See |
|---------|----------|-----|
| Taskbar/Dock | All | [[Platform Layer]] |
| System Tray | All | [[Platform Layer]] |
| Always-on-bottom | Windows, Linux | [[Platform Layer]] |
| Spaces/Desktops | macOS, Linux | [[Platform Layer]] |

## Internal Links

- [[Platform Layer]] — OS-specific window APIs
- [[Scene]] — Content rendered in windows
- [[Rendering Architecture]] — Surface rendering

## Future Expansion

- Picture-in-picture mode
- Detachable floating components
- Touch and pen input support

## References

- [[Runtime Architecture]]
- [[Platform Layer]]
- [[Scene]]
