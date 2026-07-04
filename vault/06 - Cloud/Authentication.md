---
title: Authentication
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - cloud
  - auth
  - identity
---

# Authentication

## Purpose
Define the user account directory system and secure access protocols used by Aurora Hub and Cloud systems.

## Scope
Covers user registration, multi-factor login steps, token structures (OAuth2, JWT), and authentication lifetimes.

## Responsibilities
- Maintain account databases securely.
- Enforce secure credential management protocols.
- Streamline client-side ticket storage.

## Key Concepts
- **OAuth Integration**: Github, Discord, and Email-password registration options.
- **Cryptographic User IDs**: Verification links for signing uploaded marketplace packages.

```mermaid
graph TD
    CLI[Client / CLI] -->|Request Login| AUTH[Auth Endpoint]
    AUTH -->|Authorize Identity| provider[OAuth Provider]
    provider -->|Send Token| AUTH
    AUTH -->|Issue JWT| CLI
```

## Internal Links
- [[Aurora Cloud]]
- [[Aurora Hub]]
- [[Security Model]]
- [[Publishing]]

## Future Expansion
- Passwordless passkey support.
- Custom enterprise Active Directory mappings.

## References
- [[Project Goals]]
- [[Monetization]]\n