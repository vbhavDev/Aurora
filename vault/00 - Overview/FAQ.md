---
title: FAQ
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - overview
  - help
---

# FAQ

## Overview

Frequently Asked Questions regarding the scope, architecture, and deployment targets of the Aurora engine.

## Purpose

Provide rapid clarification on common technical questions and dispel misconceptions about the project's identity.

## Questions & Answers

### Is Aurora a Rainmeter clone?

No. Aurora is a modern, modular, cross-platform Desktop UI Engine. While it allows users to customize desktop workspaces, it is designed like a game engine with a decoupled architecture (Kernel, Runtime, Renderer) and runs natively on Windows, Linux, and macOS.

### Does Aurora require cloud services?

No. Aurora V1 is a completely local native engine. All synchronization, marketplace, and remote options are speculative roadmap items for the future.

### Why is the Kernel separate from the Runtime?

To keep the core systems code clean. The [[Kernel]] manages tasks like Dependency Injection, events routing, and logging without knowing about visual concepts like "Scenes" or "Desktop Components". The [[Runtime]] builds on top of the Kernel to introduce those desktop terms.

## Future Expansion

- Add user-contributed troubleshooting FAQs.

## Related Notes

- [[Vision]]
- [[Aurora Philosophy]]
