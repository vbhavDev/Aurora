---
title: FAQ
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - overview
  - faq
  - reference
---

# FAQ

## Purpose

Answer frequently asked questions about Aurora for new contributors, users, and evaluators.

## Scope

Covers project identity, technical decisions, and ecosystem questions.

## General

### What is Aurora?

Aurora is a cross-platform **Desktop Experience Platform**. It lets users create, customise, automate, and share complete desktop experiences using [[Desktop Component|Desktop Components]], [[Scene|Scenes]], [[Plugin|Plugins]], and [[Theme|Themes]]. See [[Vision]].

### Is Aurora a Rainmeter clone?

**No.** Aurora is not a clone of [[Rainmeter]] or any existing tool. While Aurora draws inspiration from many projects (see [[Rainmeter]], [[Wallpaper Engine]]), it is architecturally distinct — built on modern technologies (React, TypeScript, Electron) with a focus on cross-platform support, GPU rendering, and a full developer ecosystem. See [[Aurora Philosophy]].

### What platforms does Aurora support?

Windows, Linux, and macOS. See [[Platform Layer]].

## Technical

### What technologies does Aurora use?

React, TypeScript, Electron, and native platform APIs. Rendering is GPU-accelerated. See [[System Architecture]].

### How is Aurora different from Electron apps?

Aurora uses [[Electron]] as a runtime foundation but adds a complete [[Scene]] system, GPU-accelerated [[Rendering Architecture|rendering pipeline]], [[Plugin]] sandboxing, and native [[Platform Layer|platform integration]] that standard Electron apps do not provide.

### Is Aurora performant?

Performance is a core principle. Aurora targets 60 FPS rendering and sub-200ms startup. See [[Performance]].

## Ecosystem

### Can I build and sell components?

Yes. The [[Aurora Hub]] supports free and paid content. See [[Publishing]] and [[Monetization]].

### How do I contribute?

See [[Contributing]] and [[Git Workflow]].

## Future Expansion

- Troubleshooting FAQ
- Migration guide from Rainmeter
- Platform-specific FAQ sections

## References

- [[Vision]]
- [[Aurora Philosophy]]
- [[Glossary]]
