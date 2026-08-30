---
title: Aurora SDK
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - sdk
  - tools
---

# Aurora SDK

## Purpose

Expose standardized development APIs, typescript schemas, and compiler rules to extension developers.

## Scope

Includes API bindings for components, custom plugins, CLI helpers, and themes compile configurations.

## Responsibilities

- Provide unified TypeScript type declarations.
- Standardize manifest structure validation.
- Expose runtime APIs safely.

## SDK Architecture

```mermaid
graph TD
    SDK[Aurora SDK] --> C_SDK[Component SDK]
    SDK --> P_SDK[Plugin SDK]
    SDK --> T_SDK[Theme SDK]
    SDK --> CLI[Aurora CLI]
```

## Future Expansion

- Emulation runtime tools for testing layouts locally.

## References

- [[Component SDK]]
- [[Plugin SDK]]
- [[Theme SDK]]
