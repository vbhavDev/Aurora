---
title: AI Components
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - ai
  - component
  - runtime
---

# AI Components

## Purpose
Specify visual [[Desktop Component|Desktop Components]] built to interact directly with intelligence endpoints.

## Scope
Covers local interface wrappers, context parsing, model execution threads, and chat panels UI components.

## Responsibilities
- Abstract chat, code preview, and task execution layouts into clean templates.
- Sandboxing conversational model context files.
- Deliver real-time response generation streams without blocking.

## Key Concepts
- **Live Stream Binding**: Utilizing server-sent text streams directly inside React UI hooks.
- **Context Bridges**: Components querying workspace layouts to modify system attributes safely.

```mermaid
graph TD
    AIC[AI Component] -->|User Input| CHAT[Chat Interface]
    AIC -->|Asks Core| SYS[Event Bus Bridge]
    SYS -->|Allowed Actions| RUN[Runtime Environment]
```

## Internal Links
- [[Aurora AI]]
- [[Desktop Component]]
- [[Event Bus]]
- [[Security Model]]

## Future Expansion
- Modular AI block system mapping model tools straight to automation triggers.
- In-component image generator frame targets.

## References
- [[Component SDK]]
- [[UX Principles]]\n