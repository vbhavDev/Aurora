---
title: Aurora Philosophy
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - overview
  - philosophy
  - foundation
---

# Aurora Philosophy

## Purpose

Establish the core design philosophy that drives every architectural and product decision in Aurora.

## Scope

Covers the fundamental beliefs and constraints that shape how Aurora is built.

## Core Beliefs

### 1. The Desktop Is a Canvas

The desktop is not just a launcher for applications — it is a **composable creative surface**. [[Scene|Scenes]] and [[Desktop Component|Desktop Components]] transform idle screen real estate into living, interactive experiences.

### 2. Composition Over Configuration

Aurora favours small, composable primitives over monolithic features. A [[Workspace]] is composed of [[Scene|Scenes]], which contain [[Layer|Layers]], which host [[Desktop Component|Desktop Components]]. Each level is independently reusable.

### 3. Developer Experience Is User Experience

If the [[Aurora SDK]] is hard to use, the ecosystem fails. API design, documentation, error messages, and tooling must be treated as first-class product surfaces.

### 4. Performance Is a Feature

Users will reject any system that makes their desktop feel slow. The [[Rendering Architecture]] targets 60 FPS. The [[Runtime Architecture]] targets sub-200ms cold start. See [[Performance]].

### 5. Platform Respect

Aurora adapts to each OS rather than forcing a uniform experience. The [[Platform Layer]] respects native conventions, system themes, and accessibility APIs.

### 6. Open Ecosystem

The [[Aurora Hub]] is open to all developers. The [[Package Format]] is documented. The [[CLI]] enables local development without gatekeeping.

## Key Concepts

- **Composability** — Everything is a building block.
- **Transparency** — Open-source core, open governance.
- **Pragmatism** — Ship quality over perfection.

## Future Expansion

- Formal design system principles
- Community governance model

## References

- [[Vision]]
- [[Project Goals]]
- [[UX Principles]]
