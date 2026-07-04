---
title: Desktop Component
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - component
  - building-block
---

# Desktop Component

## Purpose

Define the Desktop Component as the fundamental building block of Aurora's visual and interactive system.

## Scope

Covers what a Desktop Component is, how it behaves, and how it integrates with the rest of Aurora. SDK details are in [[Component SDK]].

## Responsibilities

- Render interactive content within a [[Layer]]
- Accept user input (mouse, keyboard, touch)
- Respond to [[Theme]] tokens for consistent styling
- Communicate with other components via the [[Event Bus]]
- Declare dependencies and permissions in a manifest

## Key Concepts

### What Is a Desktop Component?

A Desktop Component is a **self-contained, interactive element** that lives on a [[Layer]] within a [[Scene]]. Examples include clocks, system monitors, media players, weather displays, quick-launch panels, and custom visualisations.

> **Terminology:** Always use "Desktop Component" — never "widget". See [[Glossary]].

### Component Anatomy

```mermaid
graph TD
    DC[Desktop Component] --> VIEW[View - React]
    DC --> LOGIC[Logic - TypeScript]
    DC --> STYLE[Style - Theme Tokens]
    DC --> MANIFEST[Manifest - JSON]
```

- **View** — React component tree
- **Logic** — TypeScript business logic
- **Style** — Styled using [[Theme]] design tokens
- **Manifest** — Metadata, permissions, and configuration schema. See [[Package Format]].

### Lifecycle

1. **Registered** — Component type is known to the runtime
2. **Instantiated** — An instance is placed on a [[Layer]]
3. **Mounted** — React tree is rendered
4. **Updated** — Props or state change
5. **Unmounted** — Removed from the layer

### Communication

Components communicate through the [[Event Bus]], never by direct reference. This ensures loose coupling and plugin isolation.

## Internal Links

- [[Layer]] — Hosting surface
- [[Component SDK]] — How to build components
- [[Theme]] — Styling system
- [[Event Bus]] — Communication

## Future Expansion

- Component nesting (container components)
- Drag-and-drop between layers
- [[Aurora AI|AI]]-generated components

## References

- [[Domain Model]]
- [[Component SDK]]
- [[Package Format]]
