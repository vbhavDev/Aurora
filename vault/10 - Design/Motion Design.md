---
title: Motion Design
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - design
  - motion
  - animation
---

# Motion Design

## Purpose
Set the animation guidelines, duration limits, and transition easing values for interactive elements.

## Scope
Covers scene transition durations, widget placement paths, hovering actions, and active animations.

## Responsibilities
- Prevent animation lag by avoiding CPU-heavy rendering rules.
- Respect system preferences for reduced motion.
- Keep animation durations brief and snappy.

## Core Motion Tokens

```mermaid
graph LR
    TRANS[Transitions] --> fast[--transition-fast: 150ms]
    TRANS --> base[--transition-base: 250ms]
    TRANS --> slow[--transition-slow: 400ms]
```

- `--ease-out-expo`: `cubic-bezier(0.16, 1, 0.3, 1)` (used for UI entries).
- `--ease-in-out`: `cubic-bezier(0.87, 0, 0.13, 1)` (used for scene changes).

## Internal Links
- [[Theme]]
- [[UX Principles]]
- [[Rendering Architecture]]
- [[Theme SDK]]

## Future Expansion
- Framerate-aware physics animation loops.
- Shader-based canvas hover effects.

## References
- [[Accessibility]]
- [[Performance]]\n