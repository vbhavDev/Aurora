---
title: Component SDK
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - sdk
  - component
---

# Component SDK

## Purpose

Expose compiler bindings, UI helpers, and event hooks required to build custom visual [[Desktop Component System|Desktop Components]].

## Scope

Applies to React hooks, canvas drawing loops, and component configurations constraints.

## Responsibilities

- Expose React base modules and design token interfaces.
- Safe hooks binding components state to the central [[Event Bus]].
- Enforce dimensions validation on compiled output bundles.

## Core Concepts

- **React Components Compiler**: Standardizing typescript packages compiling down to lightweight client bundles.
- **Dynamic Hook States**: Hooking visual components straight to live system statistics.

## Future Expansion

- Hot module reloading developer configurations.

## References

- [[Desktop Component System]]
- [[Theme SDK]]
