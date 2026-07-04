---
title: VS Code
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - research
  - extensibility
  - plugins
---

# VS Code

## Purpose
Analyze VS Code's extension host model to build a robust, stable, and secure plugin API for Aurora.

## Scope
Evaluating extension process isolation, API namespace constraints, event contribution points, and marketplace publishing.

## Overview
Visual Studio Code is Microsoft's highly popular code editor, built on Electron and renowned for its massive extension ecosystem.

## Strengths
- Extensions run in a separate process, preventing UI locks.
- Immutable core API prevents plugins from monkey-patching internal structures.
- Declarative contribution points (`package.json` specifications) allow lazy-loading.

## Weaknesses
- UI customization is highly restricted (extensions cannot inject arbitrary HTML/CSS into the main UI easily).
- High memory usage due to multiple backend node processes.

## Lessons for Aurora
- **Lazy-Load Extensions**: Load plugins only when their associated scene or component is active.
- **Isolated Extension Process**: Run plugins in dedicated processes or workers.
- **Declarative Manifests**: Require plugins to declare capabilities before initialization.

## Internal Links
- [[Plugin]]
- [[Plugin SDK]]
- [[Security Model]]
- [[Package Format]]

## References
- [[Electron]]
- [[Aurora Hub]]\n