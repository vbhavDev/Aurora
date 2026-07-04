---
title: Package Format
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - sdk
  - package
  - spec
---

# Package Format

## Purpose
Define the structure and format of Aurora extension packages, ensuring secure, fast, and uniform distribution.

## Scope
Covers zip-based bundle archives (`.aurora`), folder manifests (`manifest.json`), and cryptographic signatures.

## Responsibilities
- Specify mandatory directory layouts for compiled code.
- Enforce strict parsing rules for package metadata.
- Secure packages using hash verification keys.

## Key Concepts
- **Aurora Bundle (.aurora)**: A compressed zip archive holding built assets.
- **Manifest Schema**: Declarative configuration specifying permissions, entry points, and dependencies.

```mermaid
graph TD
    PKG[Package .aurora] --> MAN[manifest.json]
    PKG --> ASSET[Assets / Icons]
    PKG --> DIST[Compiled JS / CSS]
    PKG --> SIG[Signature metadata]
```

## Internal Links
- [[Aurora Hub]]
- [[Publishing]]
- [[Security Model]]
- [[CLI]]

## Future Expansion
- Differential package updates for large background assets.
- Multi-architecture native binary packaging.

## References
- [[Glossary]]
- [[Verification]]\n