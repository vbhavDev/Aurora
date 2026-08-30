---
title: Coding Standards
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - development
  - coding
---

# Coding Standards

## Purpose

Enforce uniform typescript coding styles and architectural patterns across the core repository.

## Scope

TypeScript conventions, formatting configurations, and naming rules.

## Responsibilities

- Block compile targets if files exceed complexity limits.
- Prevent direct OS calls outside the [[Platform Layer]] package.
- Guard against unsafe memory operations in renderer loops.

## Key Rules

- **No Direct Imports**: Apps must import interfaces, not implementation files.
- **Strict Typing**: Avoid `any` types; all API surfaces require typed schemas.

## References

- [[Monorepo]]
- [[Testing]]
