---
title: Coding Standards
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - development
  - standards
  - style
---

# Coding Standards

## Purpose
Establish stylistic and structural coding conventions to keep the Aurora codebase uniform, readable, and maintainable.

## Scope
Covers language specifications (TypeScript, React), naming rules, directory organization, and linting rules.

## Responsibilities
- Align coding style across developers.
- Enforce strict typing targets to avoid runtime errors.
- Safeguard against standard security vulnerabilities.

## Key Concepts
- **Strict TypeScript**: No `any` type usage, strict null checking, and exact return signatures.
- **Component Isolation**: Zero global state assumptions outside defined hooks.

```mermaid
graph LR
    CODE[Developer Code] -->|Lint / Format| PR[Pre-commit Hooks]
    PR -->|Typecheck| Build[CI Build Pipeline]
    Build -->|Pass| MERGE[Merged]
```

## Internal Links
- [[Git Workflow]]
- [[Testing]]
- [[Monorepo]]
- [[Contributing]]

## Future Expansion
- Automated lint rule updates.
- Commit message template enforcement.

## References
- [[System Architecture]]
- [[Runtime Architecture]]\n