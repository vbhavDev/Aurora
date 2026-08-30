---
title: Kernel
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - kernel
---

# Kernel

## Overview

The Kernel is the primary runtime manager of the Aurora engine, coordinating non-visual execution, service registration, state storage, and application lifecycles.

## Purpose

Run low-level background services, coordinate dependency injection, and resolve configurations while keeping systems insulated from rendering processes.

## Responsibilities

- Initialize and run the core execution loops.
- Resolve dependency trees for registered platform modules.
- Host the central [[Event Bus]] router.
- Parse configuration JSON configurations and manage local log streams.

## Core Concepts

- **Service Registry**: The central mapping structure of system services (e.g., FileSystem, Metrics API).
- **Module Injection**: Modules announce capability interfaces to the Kernel during setup.

```mermaid
graph TD
    Boot[Kernel Boot] --> init[Init Registries]
    init --> modules[Load Shared Modules]
    modules --> runtime[Initialize Runtime Engine]
```

## Future Expansion

- Multi-threaded worker management for background modules.

## Related Notes

- [[Kernel Architecture]]
- [[Runtime]]
- [[Event Bus]]
