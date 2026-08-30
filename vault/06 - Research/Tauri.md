---
title: Research: Tauri
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - research
  - tauri
---

# Research: Tauri

## Overview

Tauri uses a Rust back-end to launch native OS webviews for rendering desktop interfaces.

## Strengths

- Very small memory footprint and executable outputs.
- High security IPC sandboxing model.

## Weaknesses

- Relies on system-installed webviews, causing visual differences across OS versions.
- WebKitGTK engine on Linux can struggle with heavy Canvas/WebGL animations.

## Lessons for Aurora

- **Capability Controls**: Require strict manifest definitions for IPC calls.
- **Unified Engine**: Ensure components render consistently across Windows, Linux, and macOS.

## Related Notes

- [[Platform Layer]]
- [[Rendering Architecture]]
