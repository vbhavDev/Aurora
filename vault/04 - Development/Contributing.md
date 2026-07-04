---
title: Contributing
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - development
  - community
  - onboarding
---

# Contributing

## Purpose
Provide new and returning contributors with instructions on setting up their environment and submitting changes.

## Scope
Covers local machine configurations, monorepo initialization, issue tracking, and code contribution standards.

## Responsibilities
- Welcome and guide new developers.
- Maintain community behavior guidelines.
- Standardize the communication format on issues.

## Key Concepts
- **Contributor License Agreements**: Ensuring legally safe open-source source management.
- **First-Time Contribution Paths**: Keeping "good first issue" tags maintained.

```mermaid
graph TD
    USER[Contributor] -->|Fork & Setup| ENV[Local Env]
    ENV -->|Write Code| PR[Pull Request]
    PR -->|Code Review| REVIEW{Approved?}
    REVIEW -->|Yes| MERGE[Merged to Main]
    REVIEW -->|No| ENV
```

## Internal Links
- [[Monorepo]]
- [[Git Workflow]]
- [[Coding Standards]]
- [[Project Goals]]

## Future Expansion
- Automated onboarding setup scripts.
- Contributor mentorship program.

## References
- [[Aurora Philosophy]]
- [[Testing]]\n