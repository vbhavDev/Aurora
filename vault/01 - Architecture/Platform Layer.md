---
title: Platform Layer
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - architecture
  - platform
---

# Platform Layer

## Overview

The Platform Layer acts as the abstraction interface between the core Aurora engine and the target host Operating System (Windows, Linux, macOS).

## Purpose

Prevent the [[Kernel]] and [[Runtime]] from invoking platform-specific APIs directly, ensuring that the engine code remains OS-agnostic and highly portable.

## Responsibilities

- Abstract OS window management (layering, window anchoring, desktop placement).
- Bridge native platform APIs (system notifications, shortcut keys, device hooks).
- Manage file system operations and secure directories.
- Provide uniform access to hardware diagnostics (CPU, RAM, GPU metrics).

## Architecture

The Platform Layer exposes unified interfaces that resolve to native implementation backends depending on the target OS compiling environment.

```mermaid
graph TD
    PLAT[Platform Interface] -->|Windows| WinAPI[Win32 / User32]
    PLAT -->|Linux| X11[X11 / Wayland / D-Bus]
    PLAT -->|macOS| Cocoa[Cocoa / AppKit]
```

## Core Concepts

- **OS-Agnostic Abstraction**: The core engine compiles against identical function signatures regardless of the compiler targets.
- **Native Anchoring**: Hooking into OS-specific window managers to mount render surfaces underneath standard desktop applications.

## Future Expansion

- Support for mobile companion rendering hooks.

## Related Notes

- [[System Architecture]]
- [[Runtime Architecture]]
- [[Window Manager]]
