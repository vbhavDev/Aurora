---
title: Research: VS Code
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - research
  - vscode
---

# Research: VS Code

## Overview

VS Code is built on Electron and relies on an isolated process structure to load plugins.

## Strengths

- Running plugins in isolated host processes keeps the UI from stalling.
- Declarative registration model prevents unneeded script startups.

## Weaknesses

- Restricts extensions from easily editing the main UI layouts structure.

## Lessons for Aurora

- **Process Boundaries**: Keep custom plugins isolated from the core render engine window.
- **Lazy Loading**: Load extension packages only when active scenes require them.

## Related Notes

- [[Plugin System]]
- [[Security Model]]
