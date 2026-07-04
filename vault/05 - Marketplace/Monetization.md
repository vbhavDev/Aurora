---
title: Monetization
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - marketplace
  - business
  - creator
---

# Monetization

## Purpose
Describe options, tools, and payment pipelines for developers wanting to sell assets on the [[Aurora Hub]].

## Scope
Covers paid licenses, subscription formats, donation support (BuyMeACoffee, Patreon integration), and transaction processing fees.

## Responsibilities
- Enable sustainable developer businesses around Aurora.
- Provide secure payment checkout structures.
- Manage digital rights tokens securely.

## Key Concepts
- **Creator Hub Options**: Free with tipping, one-time payment, or subscription.
- **Fee Management**: Low-fee splits prioritizing ecosystem reinvestment.

```mermaid
graph TD
    BUY[User Purchase] -->|Gateway| PAY[Payment Processor]
    PAY -->|Fee Split| AUR[Aurora Support Fund]
    PAY -->|Main Share| CRE[Creator Wallet]
    CRE -->|Unlock Token| RUN[Runtime Client]
```

## Internal Links
- [[Aurora Hub]]
- [[Publishing]]
- [[Security Model]]
- [[Aurora Cloud]]

## Future Expansion
- Team workspace corporate bulk-licensing portal.
- Bundled experience subscription pools.

## References
- [[Project Goals]]
- [[Authentication]]\n