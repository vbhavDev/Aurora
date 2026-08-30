---
title: Monorepo
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - development
  - monorepo
---

# Monorepo

## Purpose

Outline the structure, packages relationships, and compile configurations of the central Aurora repository.

## Scope

Applies to the pnpm workspaces config, build paths, and developer tools.

## Repository Layout

```
aurora/
├── hosts/              # Native bootstrap host wrappers
│   └── desktop-electron/ # Desktop Electron development host bootstrap app
├── packages/           # Pluggable packages
│   ├── kernel/         # Aurora Kernel core logic module
│   ├── runtime/        # Aurora Runtime desktop manager
│   ├── renderer/       # Aurora Renderer graphics painter
│   ├── platform/       # OS abstraction platform implementations
│   └── sdk/            # Unified developer APIs and typings
├── tooling/            # Developer tools
│   └── cli/            # Aurora CLI code
├── shared/             # General types, helpers, and utilities
├── examples/           # Reference components and test workspaces
├── tests/              # E2E test suites and benchmarks
└── vault/              # Obsidian architecture documentation
```

## Future Expansion

- Remote devcontainer workspace builds setups.

## References

- [[System Architecture]]
- [[Coding Standards]]
