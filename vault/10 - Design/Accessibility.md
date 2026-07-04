---
title: Accessibility
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - design
  - accessibility
  - a11y
---

# Accessibility

## Purpose
Ensure Aurora meets digital accessibility standards (WCAG 2.1 AA) for all users, including those using assistive technology.

## Scope
Covers keyboard navigation, screen reader access, contrast levels, and reduced motion settings.

## Responsibilities
- Ensure every interactive element is focusable via keyboard.
- Maintain a proper ARIA attribute mapping model inside React SDK structures.
- Support system-level high-contrast and reduced motion preferences.

## Key Access Pillars

### 1. Keyboard Nav
- Logical tab focus rings on all components.
- Direct keys to open management settings panels (`Ctrl+Shift+A` or `Cmd+Shift+A`).

### 2. Screen Readers
- Use semantic HTML tags.
- Apply dynamic labels to system resource graphs.

### 3. Reduced Motion
- Disable background animations when the operating system's reduced-motion setting is active.

## Internal Links
- [[UX Principles]]
- [[Color System]]
- [[Typography]]
- [[Motion Design]]

## Future Expansion
- Automated accessibility checking in CI pipeline builds.
- Voice command layout settings control.

## References
- [[Project Goals]]
- [[Component SDK]]\n