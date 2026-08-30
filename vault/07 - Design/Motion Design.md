---
title: Motion Design
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - design
  - motion
---

# Motion Design

## Overview

Motion Design specifies UI transition speeds, cubic-bezier curves, and movement limits.

## Purpose

Animate scene transitions and visual updates smoothly without consuming CPU rendering budgets.

## Transition Values

- `--duration-fast`: 150ms for simple clicks or hovers.
- `--duration-base`: 250ms for opening panels.
- `--duration-slow`: 400ms for entire scene switches.
- `--ease-expo`: `cubic-bezier(0.16, 1, 0.3, 1)` default curves.

## Related Notes

- [[Rendering Architecture]]
- [[Accessibility]]
