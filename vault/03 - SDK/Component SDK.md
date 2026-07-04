---
title: Component SDK
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - sdk
  - component
  - react
---

# Component SDK

## Purpose
Enable developers to build custom visual [[Desktop Component|Desktop Components]] for the Aurora platform using React and TypeScript.

## Scope
Covers the rendering model, state bindings, API contracts, and lifecycle hooks exposed to components.

## Responsibilities
- Expose React base components and hooks for UI design.
- Provide secure bindings to the [[Event Bus]] for reactive data flows.
- Enforce the styling constraints set by the [[Theme]] tokens.

## Key Concepts
- **Reactive State Bindings**: Hook-based API for accessing live system metrics.
- **Sandbox Compliance**: Automatically wraps components inside isolated rendering frames.

```mermaid
graph LR
    COMP[Component Code] -->|Imports| SDK[Component SDK]
    SDK -->|Renders within| BOX[Sandbox Renderer]
    BOX -->|Composed by| REND[Rendering Architecture]
```

## Internal Links
- [[Desktop Component]]
- [[Theme SDK]]
- [[Event Bus]]
- [[Security Model]]

## Future Expansion
- Drag-and-drop visual layout editor.
- Visual component playground in the [[CLI]].

## References
- [[System Architecture]]
- [[UX Principles]]\n