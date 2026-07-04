---
title: Plugin
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - plugin
  - extensibility
---

# Plugin

## Purpose

Define the Plugin system that enables third-party extensibility within Aurora.

## Scope

Covers what plugins can do, how they are loaded, and their security constraints. SDK details are in [[Plugin SDK]].

## Responsibilities

- Extend Aurora's functionality without modifying the core
- Provide new [[Desktop Component|Desktop Components]], [[Automation|Automations]], or capabilities
- Operate within the [[Security Model|sandbox]]
- Declare permissions and dependencies in a manifest

## Key Concepts

### Plugin Capabilities

A Plugin can:

- Register new [[Desktop Component|Desktop Components]]
- Add [[Automation]] triggers and actions
- Expose APIs to other plugins via the [[Event Bus]]
- Add settings panels to the Aurora UI
- Integrate with external services (with permission)

### Plugin Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Installed
    Installed --> Activated : Workspace loads
    Activated --> Running : Initialise
    Running --> Suspended : Scene change
    Suspended --> Running : Scene restore
    Running --> Deactivated : Workspace unloads
    Deactivated --> [*]
```

### Sandboxing

Plugins run in isolated contexts with no direct access to Node.js, the file system, or other plugins. All capabilities are accessed through a controlled API surface. See [[Security Model]].

### Distribution

Plugins are distributed as packages through the [[Aurora Hub]] or sideloaded locally via the [[CLI]]. See [[Package Format]] and [[Publishing]].

## Internal Links

- [[Plugin SDK]] — How to build plugins
- [[Security Model]] — Sandbox rules
- [[Event Bus]] — Plugin communication
- [[Package Format]] — Distribution format

## Future Expansion

- Plugin marketplace analytics
- Plugin dependency resolution
- Hot-reload during development

## References

- [[Domain Model]]
- [[Plugin SDK]]
- [[Aurora Hub]]
- [[Security Model]]
