---
title: Architecture Decisions
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - architecture
  - decisions
---

# Architecture Decisions

## Overview
The Architecture Decisions registry records design guidelines, patterns, and historical logs concerning the structure of the Aurora engine.

## Purpose
Ensure that design principles remain transparent, keeping contributors aligned on why specific technologies and designs were selected.

## Foundational Decided Patterns

### 1. Decoupled Visual Renderer
We chose to keep the graphics rendering processes strictly separated from core systems state, ensuring that logic loops cannot block visual frame animations.

### 2. Standardized manifest schemas
All layout extensions (themes, plugins, components) require strict json manifest definitions before they can be loaded by the [[Kernel]].

## Architecture Decision Records (ADR)
- [[ADR-0004-kernel-service-model|ADR-0004: Kernel Service Model]] — Establishes the decoupled Lifecycle, Service Registry, and future Dependency Injection container boundaries.

## Future Expansion
- Integration of a formal ADR review process for pull requests modifying core modules.

## Related Notes
- [[System Architecture]]
- [[Aurora Philosophy]]
- [[Coding Standards]]
