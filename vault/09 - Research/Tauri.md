---
title: Tauri
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - research
  - runtime
  - rust
---

# Tauri

## Purpose
Assess Tauri's lightweight runtime strategies as potential targets or design goals for Aurora.

## Scope
Evaluating Rust core performance, native webview configurations, executable bundle sizing, and safety sandboxing.

## Overview
Tauri is a framework for building tiny, secure, cross-platform desktop applications using a Rust backend and native webview renderers.

## Strengths
- Extremely small memory footprint (often <15MB) and tiny installer sizes (often <5MB).
- Built-in secure IPC design and sandboxing options.
- Rust core ensures high performance and memory safety.

## Weaknesses
- Relies on system-installed webviews (WebKit/WebView2), leading to inconsistent rendering behaviors across OS versions.
- Webview engines on Linux (WebKitGTK) can have performance issues with heavy canvas/WebGL renders.
- Smaller developer ecosystem compared to Electron/Node.js.

## Lessons for Aurora
- **Strict IPC Controls**: Adopt Tauri's capability-based security model.
- **Evaluation for Future Core**: Keep the door open to porting the main process to Rust.

## Internal Links
- [[Runtime Architecture]]
- [[Rendering Architecture]]
- [[Security Model]]
- [[Performance]]

## References
- [[Electron]]
- [[Flutter]]\n