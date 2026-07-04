---
title: Electron
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - research
  - runtime
  - platform
---

# Electron

## Purpose
Examine Electron to guide the configuration of Aurora's main and renderer runtime models.

## Scope
Reviewing process orchestration boundaries, main-renderer IPC channels, memory footprints, and security capabilities.

## Overview
Electron is a framework that enables building cross-platform desktop applications using Chromium and Node.js.

## Strengths
- Proven cross-platform layout rendering across target platforms.
- Massive NPM package ecosystem and deep React/TS integration.
- Consistent rendering environment, neutralizing platform-specific quirks.

## Weaknesses
- Large idle memory profile (>80MB per render instance).
- Large package size footprints.
- Security vulnerabilities if IPC paths are left unisolated.

## Lessons for Aurora
- **Multi-tenant Rendering**: Render multiple components in a single Chromium thread to minimize memory.
- **Unrestricted IPC Sandboxing**: Keep plugins completely separate from native renderer scripts.

## Internal Links
- [[Runtime Architecture]]
- [[Security Model]]
- [[Performance]]
- [[Platform Layer]]

## References
- [[Tauri]]
- [[Flutter]]\n