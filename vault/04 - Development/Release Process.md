---
title: Release Process
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - development
  - release
  - ship
---

# Release Process

## Purpose
Standardize steps required to verify, package, and publish public updates of the Aurora platform.

## Scope
Covers versioning policy (SemVer), release candidate workflows, compiler bundling, changelog updates, and deployments.

## Responsibilities
- Safeguard the stability of released software.
- Document updates in structured release notes.
- Securely sign installer packages for Windows, Linux, and macOS.

## Key Concepts
- **Release Candidates (RC)**: Testing periods for stable release builds.
- **Semantic Versioning**: Major, minor, and patch definitions matching change impacts.

```mermaid
graph TD
    RC[Release Candidate] -->|Testing & Audits| STB[Stable Build]
    STB -->|Signing| PACK[Installer Bundles]
    PACK -->|Distribute| HUB[GitHub / Aurora Hub]
    STB -->|Publish| DOC[Documentation / Changelog]
```

## Internal Links
- [[Milestones]]
- [[Releases]]
- [[Testing]]
- [[Git Workflow]]

## Future Expansion
- Automated changelog generator based on commit tags.
- Dynamic OTA delta update deployment.

## References
- [[Project Goals]]
- [[Contributing]]\n