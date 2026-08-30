---
title: Desktop Component System
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - component
---

# Desktop Component System

## Overview

The Desktop Component System coordinates the initialization, state management, and lifecycle events of visual UI blocks within Aurora.

## Purpose

Manage individual rendering boxes, exposing SDK hooks to visual scripts while isolating them from core engine configurations.

## Responsibilities

- Instantiate component frames inside isolated sandboxes.
- Forward metrics updates from the [[Kernel]] to visual scripts.
- Enforce dimension guidelines constraints.

## Core Concepts

- **Desktop Component**: The base rendering unit (e.g. CPU monitors, weather widgets, media launchers) compiled from the [[Component SDK]].
- **Isolated Lifecycles**: Components execute inside sandboxes and can be restarted independently if they fail.

```mermaid
graph TD
    COMP[Component Instance] -->|Manifest Specs| GRID[Grid Coordinates]
    COMP -->|Listens| EB[Event Bus IPC]
    COMP -->|Styles| THEME[Theme Variables]
```

## Future Expansion

- Layout editor GUI interface integration.

## Related Notes

- [[Component SDK]]
- [[Scene System]]
- [[Security Model]]
