---
title: Monorepo
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - development
  - monorepo
  - structure
---

# Monorepo

## Purpose
Define the layout and organization of Aurora's monorepo containing core code, SDKs, CLI, and base extensions.

## Scope
Covers workspace setups, dependency management, package boundaries, and build steps.

## Responsibilities
- Maintain clear boundaries between private core code and public packages.
- Provide fast incremental builds using modern tooling (pnpm, turborepo).
- Streamline local developer boot procedures.

## Key Concepts
- **Workspace Packages**: Isolation of the core, CLI, and SDK systems.
- **Shared Tooling**: Centrally configured linting, testing, and bundlers.

```mermaid
graph TD
    REPO[Aurora Monorepo] --> APP[apps/aurora-runtime]
    REPO --> PKG[packages/]
    PKG --> P_SDK[packages/sdk]
    PKG --> P_CLI[packages/cli]
    PKG --> P_COMP[packages/ui-components]
```

## Internal Links
- [[Coding Standards]]
- [[Git Workflow]]
- [[Testing]]
- [[Aurora SDK]]

## Future Expansion
- Dockerized local testing profiles.
- Pre-configured remote dev containers.

## References
- [[System Architecture]]
- [[Contributing]]\n