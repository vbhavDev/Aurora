---
title: Publishing
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - marketplace
  - publish
  - developer
---

# Publishing

## Purpose
Outline rules, mechanics, and workflows required to submit extensions to the [[Aurora Hub]].

## Scope
Covers publisher registration, manifest specifications, CLI publishing commands, version boundaries, and release checks.

## Responsibilities
- Provide a clear workflow for developers to release products.
- Validate submissions against manifest schemas.
- Ensure package ownership namespace constraints.

## Key Concepts
- **Namespace Ownership**: Protecting creator namespaces (e.g. `@creator/my-plugin`).
- **Update Pipelines**: Enforcing sequential semantic version changes for releases.

```mermaid
graph TD
    CLI[CLI Project] -->|cli: publish| AUTH[Publisher Auth]
    AUTH -->|Validate| SCH[Manifest Checks]
    SCH -->|Upload| HUB[Aurora Hub Registry]
```

## Internal Links
- [[Aurora Hub]]
- [[Verification]]
- [[Package Format]]
- [[CLI]]

## Future Expansion
- Direct GitHub Actions integration for publishing on release tagging.
- Private developer publishing profiles.

## References
- [[Security Model]]
- [[Coding Standards]]\n