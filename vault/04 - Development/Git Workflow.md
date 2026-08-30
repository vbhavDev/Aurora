---
title: Git Workflow
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - development
  - git
---

# Git Workflow

## Purpose

Define the branching workflow, pull request requirements, and review guidelines used by core contributors.

## Scope

Covers branches, tags, and automated pull request CI actions.

## Workflow Pipeline

```
[Feature Branch: feature/topic]
       --> [Commit & Format Checks]
       --> [Pull Request & Review]
       --> [CI: Build and Type Check]
       --> [Merge: Squash to main]
```

## References

- [[Monorepo]]
- [[Contributing]]
