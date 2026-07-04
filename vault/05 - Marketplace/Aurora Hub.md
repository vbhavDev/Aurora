---
title: Aurora Hub
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - marketplace
  - hub
  - distribution
---

# Aurora Hub

## Purpose
Serve as the official central registry, repository, and interface for distributing Aurora extensions.

## Scope
Covers the registry web services, internal client UI integrations, packages categorization, and security scans.

## Responsibilities
- Store and index versioned packages.
- Provide endpoints for the runtime client to search and update packages.
- Orchestrate review pipelines.

## Key Concepts
- **Universal Marketplace**: Access components, plugins, themes, and workspace packs.
- **Integrity Scanning**: Automatic security testing on all published files.

```mermaid
graph LR
    CLI[Aurora CLI] -->|Publish| HUB[Aurora Hub]
    HUB -->|Verification| SCAN[Security Scan]
    SCAN -->|Index| DB[Registry Database]
    DB -->|Client Access| CLIENT[Aurora Runtime Client]
```

## Internal Links
- [[Publishing]]
- [[Verification]]
- [[Reviews]]
- [[Monetization]]
- [[Package Format]]

## Future Expansion
- Decentralized mirror network support.
- User collection lists and curator streams.

## References
- [[Security Model]]
- [[Plugin]]
- [[Theme]]
- [[Desktop Component]]\n