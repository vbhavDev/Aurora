---
title: Plugin SDK
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - sdk
  - plugin
---

# Plugin SDK

## Purpose

Expose background processing interfaces and lifecycle hooks to plugin creators.

## Scope

Includes system calls, filesystem sandbox APIs, metrics monitoring interfaces, and background tasks triggers.

## Responsibilities

- Safe file system access wrappers restricting plugins to designated folders.
- Standard definitions for background module lifecycles.
- Registry rules for registering automated tasks.

## Core Concepts

- **Low-level Bridges**: Safely routing OS metrics (e.g. CPU, RAM, GPU data) to the plugin execution thread.
- **Worker Hooks**: Scaffolding background logic to run isolated.

## Future Expansion

- WASM compiler build tool integrations.

## References

- [[Plugin System]]
- [[Security Model]]
