---
title: Plugin SDK
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - sdk
  - plugin
  - extensibility
---

# Plugin SDK

## Purpose
Expose core runtime capabilities to third-party developers, enabling them to build robust [[Plugin|Plugins]] that extend system capability.

## Scope
Covers back-end API access, sandboxed system calls, registration of custom triggers/actions, and background execution loops.

## Responsibilities
- Provide safe APIs for network, filesystem, and system interaction.
- Mediate communication between the plugin and the core [[Runtime Architecture]].
- Standardize manifest declaration requirements.

## Key Concepts
- **Sandboxed Contexts**: Accessing OS-level resources only through approved bridges.
- **Event-Driven Lifecycle**: Intercepting and responding to events on the [[Event Bus]].

```mermaid
graph TD
    PLUG[Plugin Engine] -->|Uses API| SDK[Plugin SDK]
    SDK -->|Verifies Perms| SEC[Security Model]
    SEC -->|Native Call| PLAT[Platform Layer]
```

## Internal Links
- [[Plugin]]
- [[Security Model]]
- [[Platform Layer]]
- [[Event Bus]]

## Future Expansion
- WASM target compiler integration for high-performance processing.
- Granular runtime memory profiling hooks.

## References
- [[Runtime Architecture]]
- [[Package Format]]\n