---
title: Desktop Experience
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - design
  - desktop
  - integration
---

# Desktop Experience

## Purpose
Outline integration targets that allow Aurora to feel like a native extension of the desktop environment.

## Scope
Covers wallpaper integration, desktop layering configurations, screen real estate margins, and shortcut systems.

## Responsibilities
- Place the core renderer surface cleanly underneath active windows.
- Respect native system features (e.g. Windows Widgets, macOS Stage Manager, GNOME Extensions).
- Standardize multi-monitor coordinate grids.

## Desktop Surface Mapping

```
+------------------------------------------+
|  Native Desktop Canvas                   |
|  +------------------------------------+  |
|  |  Aurora Renderer Surface           |  |
|  |  (Behind normal apps, above wallpaper)| |
|  |  +------------------------------+  |  |
|  |  | Component overlay            |  |  |
|  |  +------------------------------+  |  |
|  +------------------------------------+  |
+------------------------------------------+
```

## Internal Links
- [[Window Manager]]
- [[Platform Layer]]
- [[UX Principles]]
- [[Workspace]]

## Future Expansion
- Dynamically responding to desktop icon placement grids.
- Dynamic wallpaper blurring when standard app windows are focused.

## References
- [[System Architecture]]
- [[Rendering Architecture]]\n