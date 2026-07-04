---
title: Git Workflow
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - development
  - git
  - workflow
---

# Git Workflow

## Purpose
Define the branching and code review workflow required to commit changes to the Aurora repository safely.

## Scope
Covers branch naming systems, pull request templates, review expectations, merge requirements, and CI gates.

## Responsibilities
- Protect the main branch integrity.
- Facilitate code reviews for all contributions.
- Maintain a clean Git log history.

## Key Concepts
- **Feature Branching**: Development is done in isolated branches (`feature/*`, `bugfix/*`).
- **Required CI Verification**: Merging requires typechecking, linting, and automated test passes.

```mermaid
graph TD
    MAIN[main branch] -->|Branch| FEAT[feature/some-feature]
    FEAT -->|Commit| TEST[CI Checks]
    TEST -->|Review| PR[PR Review]
    PR -->|Merge Squash| MAIN
```

## Internal Links
- [[Monorepo]]
- [[Testing]]
- [[Release Process]]
- [[Contributing]]

## Future Expansion
- Automatic branch deployment to test sandboxes.
- AI-driven code review hints.

## References
- [[Coding Standards]]
- [[Project Goals]]\n