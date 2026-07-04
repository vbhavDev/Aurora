---
title: CLI
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - sdk
  - cli
  - tools
---

# CLI

## Purpose
Provide a command-line interface to orchestrate development tasks, bundle extensions, and interact with the Aurora workspace from the terminal.

## Scope
Covers commands for project scaffolding, validation, packing, local development servers, and marketplace deployment.

## Responsibilities
- Scaffold new plugins, components, and themes.
- Pack extension code into the native [[Package Format]].
- Interact with [[Aurora Hub]] for publishing.

## Key Concepts
- **Scaffolding Tooling**: Generates standardized file trees matching project standards.
- **Offline Validation**: Lints manifest permissions and bundle structures locally before upload.

```mermaid
graph TD
    CLI[Aurora CLI] -->|scaffold| SRC[Source Files]
    CLI -->|pack| PKG[Package Bundle]
    CLI -->|publish| HUB[Aurora Hub]
    CLI -->|control| RUN[Runtime Architecture]
```

## Internal Links
- [[Package Format]]
- [[Publishing]]
- [[Aurora Hub]]
- [[Coding Standards]]

## Future Expansion
- Integration of remote developer diagnostics console.
- Command-line scene controller for automation scripts.

## References
- [[Aurora SDK]]
- [[Git Workflow]]\n