---
title: Platform Layer
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - architecture
  - platform
  - cross-platform
---

# Platform Layer

## Purpose

Define how Aurora abstracts operating system differences behind a unified platform API.

## Scope

Covers the abstraction strategy for Windows, Linux, and macOS. Does not cover platform-specific implementation details.

## Responsibilities

- Provide a unified API surface for desktop integration
- Abstract window management, tray, notifications, and system events
- Handle platform-specific rendering surface creation
- Manage native file system and process APIs

## Platform Abstraction

```mermaid
graph TB
    CORE[Aurora Core] --> PAL[Platform Abstraction Layer]
    PAL --> WIN[Windows Module]
    PAL --> LIN[Linux Module]
    PAL --> MAC[macOS Module]

    WIN --> WINAPI[Win32 / WinRT]
    LIN --> X11[X11 / Wayland]
    MAC --> COCOA[Cocoa / AppKit]
```

## Key Concepts

### Abstraction Boundaries

| Capability | Windows | Linux | macOS |
|-----------|---------|-------|-------|
| Window management | Win32 | X11 / Wayland | AppKit |
| System tray | Shell_NotifyIcon | StatusNotifier | NSStatusItem |
| Notifications | WNS / Toast | libnotify | UNUserNotification |
| File watchers | ReadDirectoryChanges | inotify | FSEvents |
| GPU surface | DirectX / ANGLE | EGL / GLX | Metal / OpenGL |

### Platform Respect

Aurora follows the [[Aurora Philosophy]] principle of **Platform Respect** — adapting to each OS's conventions rather than forcing uniformity. This includes honouring system themes, accessibility settings, and input methods.

### Native Bindings

Platform-specific functionality is exposed through Node.js native addons, keeping the core TypeScript codebase platform-agnostic.

## Future Expansion

- ChromeOS support evaluation
- Wayland-first Linux support
- ARM architecture support (Apple Silicon, Snapdragon)

## References

- [[System Architecture]]
- [[Aurora Philosophy]]
- [[Window Manager]]
- [[Security Model]]
