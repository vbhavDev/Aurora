---
title: Aurora SDK
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - sdk
  - tools
  - developer
---

# Aurora SDK

## Purpose
The Aurora SDK serves as the primary developer kit for extending the Aurora Desktop Experience Platform. It provides the necessary libraries, typings, and tooling to build custom desktop experiences.

## Scope
This document outlines the high-level architecture of the Aurora SDK, its core packages, and integration patterns for developers.

## Responsibilities
- Provide unified API access to the [[Runtime Architecture|Aurora Runtime]].
- Expose typed bindings for building [[Desktop Component|Desktop Components]], [[Plugin|Plugins]], and [[Theme|Themes]].
- Standardize developer tooling through the [[CLI]].

## Key Concepts
- **Universal Extension Point**: The SDK allows unified extension of the workspace graph.
- **Unified Tooling**: Single command line workflow via the [[CLI]] for scaffolding and testing.

```mermaid
graph TD
    SDK[Aurora SDK] --> C_SDK[Component SDK]
    SDK --> P_SDK[Plugin SDK]
    SDK --> T_SDK[Theme SDK]
    SDK --> CLI[CLI Tool]
```

## Internal Links
- [[Component SDK]]
- [[Plugin SDK]]
- [[Theme SDK]]
- [[CLI]]
- [[Package Format]]

## Future Expansion
- Hot-reloading emulation environment.
- Cloud-integrated testing environment via [[Aurora Cloud]].

## References
- [[System Architecture]]
- [[Domain Model]]\n