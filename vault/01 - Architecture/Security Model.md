---
title: Security Model
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - architecture
  - security
  - sandbox
---

# Security Model

## Purpose

Define the security architecture that protects users from malicious or buggy extensions while enabling a powerful plugin ecosystem.

## Scope

Covers sandboxing, permissions, and trust boundaries. Does not cover cloud authentication (see [[Authentication]]).

## Responsibilities

- Isolate [[Plugin|Plugins]] from the core runtime and each other
- Enforce a permission system for sensitive APIs
- Validate content from the [[Aurora Hub]]
- Protect user data and system resources

## Trust Boundaries

```mermaid
graph TB
    subgraph Trusted["Trusted Zone"]
        CORE[Aurora Runtime]
        RENDERER[Renderer]
    end

    subgraph Sandboxed["Sandboxed Zone"]
        P1[Plugin A]
        P2[Plugin B]
        C1[Community Component]
    end

    subgraph External["External"]
        HUB[Aurora Hub]
        CLOUD[Aurora Cloud]
    end

    CORE -->|Controlled API| Sandboxed
    Sandboxed -->|Permission Request| CORE
    HUB -->|Verified Packages| CORE
    CORE -->|Encrypted| CLOUD
```

## Key Concepts

### Permission Model

Plugins declare required permissions in their [[Package Format|manifest]]. Users grant permissions at install time. Sensitive capabilities include:

- File system access
- Network requests
- System notifications
- Clipboard access
- Process execution

### Sandbox

Each [[Plugin]] runs in an isolated context with no direct access to Node.js APIs, the main process, or other plugins. Communication happens exclusively through the [[Event Bus]].

### Package Verification

Content published to the [[Aurora Hub]] undergoes automated scanning and optional manual [[Verification]]. Packages are signed to prevent tampering.

## Future Expansion

- Capability-based security model
- Runtime permission revocation
- Audit logging for sensitive operations

## References

- [[Plugin]]
- [[Runtime Architecture]]
- [[Aurora Hub]]
- [[Verification]]
- [[Package Format]]
