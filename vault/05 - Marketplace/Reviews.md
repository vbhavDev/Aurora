---
title: Reviews
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - marketplace
  - community
  - reviews
---

# Reviews

## Purpose
Define moderation rules, feedback guidelines, and systems to handle community evaluations on the [[Aurora Hub]].

## Scope
Covers user ratings, written reviews, moderation checks, spam reporting, and developer response channels.

## Responsibilities
- Keep review sections helpful and constructive.
- Prevent review-bombing or spam campaigns.
- Provide tools for creators to resolve user bug tickets directly.

## Key Concepts
- **Verified Installer Reviews**: Restricting primary reviews to verified downloaders.
- **Dispute Mediation**: Escalation workflows for flagged or abusive posts.

```mermaid
graph LR
    USER[User] -->|Writes Review| MOD{Auto Mod Filters}
    MOD -->|Clear| HUB[Hub Listing]
    MOD -->|Flagged| QUEUE[Moderation Queue]
    QUEUE -->|Verify| HUB
```

## Internal Links
- [[Aurora Hub]]
- [[Publishing]]
- [[Verification]]
- [[FAQ]]

## Future Expansion
- Integration of GitHub issue link attachments to bug-related reviews.
- Peer-to-peer technical reviews.

## References
- [[Aurora Philosophy]]
- [[Monetization]]\n