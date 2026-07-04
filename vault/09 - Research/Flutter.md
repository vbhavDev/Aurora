---
title: Flutter
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - research
  - rendering
  - framework
---

# Flutter

## Purpose
Evaluate Flutter's rendering pipeline and canvas abstraction architecture to guide Aurora's visual engine design.

## Scope
Reviewing Impeller/Skia rendering engines, custom painting models, and cross-platform UI composition paradigms.

## Overview
Flutter is Google's open-source UI software development kit for building compiled, cross-platform applications.

## Strengths
- Direct paint execution via GPU (Skia/Impeller), bypassing OS widget frameworks entirely.
- Pixel-perfect consistency across Windows, Linux, macOS, and mobile.
- High-performance animation engine.

## Weaknesses
- Integrates poorly with standard web ecosystem components (e.g., embedding arbitrary HTML/JS tools is complex).
- Substantial engine runtime overhead for simple widget targets.
- High learning curve for developers unfamiliar with Dart.

## Lessons for Aurora
- **Unified Painting Target**: The UI should feel unified, resembling a game viewport rather than independent windows.
- **Consistent Frame Timings**: Emulate Flutter's approach to animation frames scheduling.

## Internal Links
- [[Rendering Architecture]]
- [[Desktop Component]]
- [[Motion Design]]
- [[Platform Layer]]

## References
- [[Tauri]]
- [[Unreal Engine]]\n