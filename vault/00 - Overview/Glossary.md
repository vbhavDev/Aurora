---
title: Glossary
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - overview
  - glossary
  - reference
---

# Glossary

## Purpose

Define all key terms used across the Aurora project to ensure consistent terminology.

## Scope

Canonical definitions for every domain concept. All documentation must use these terms exactly as defined here.

## Terms

### Workspace
The top-level container that holds an entire desktop experience. A [[Workspace]] contains one or more [[Scene|Scenes]] and associated configuration. See [[Workspace]].

### Scene
A composable visual layout within a [[Workspace]]. Each Scene defines a collection of [[Layer|Layers]] and [[Desktop Component|Desktop Components]] arranged spatially. See [[Scene]].

### Layer
A rendering and interaction plane within a [[Scene]]. Layers control z-ordering, input routing, and compositing. See [[Layer]].

### Desktop Component
The fundamental building block of Aurora's visual system. A self-contained, interactive element rendered within a [[Layer]]. **Not called a widget.** See [[Desktop Component]].

### Theme
A collection of design tokens — colours, typography, spacing, and motion — that style [[Desktop Component|Desktop Components]] and [[Scene|Scenes]] consistently. See [[Theme]].

### Plugin
An extension module that adds capabilities to the [[Runtime Architecture|Aurora Runtime]] without modifying the core. Plugins are sandboxed. See [[Plugin]].

### Automation
Rule-based or trigger-based workflows that react to system events, user actions, or schedules. See [[Automation]].

### Aurora Runtime
The core execution environment that manages the lifecycle of [[Workspace|Workspaces]], [[Scene|Scenes]], [[Plugin|Plugins]], and [[Desktop Component|Desktop Components]]. See [[Runtime Architecture]].

### Renderer
The GPU-accelerated rendering engine that composites [[Layer|Layers]] and [[Desktop Component|Desktop Components]] onto the desktop surface. See [[Rendering Architecture]].

### Aurora SDK
The developer toolkit for building [[Desktop Component|Desktop Components]], [[Plugin|Plugins]], and [[Theme|Themes]]. See [[Aurora SDK]].

### CLI
The command-line interface for scaffolding, developing, testing, and packaging Aurora extensions. See [[CLI]].

### Aurora Hub
The official marketplace for discovering, installing, and distributing Aurora content. See [[Aurora Hub]].

### Aurora Cloud
Cloud services providing [[Sync|synchronisation]], [[Authentication|authentication]], and [[Backup|backup]] for Aurora users. See [[Aurora Cloud]].

### Aurora AI
AI-powered features including [[Scene Generation|scene generation]], intelligent suggestions, and natural-language automation. See [[Aurora AI]].

### Experience Pack
A shareable bundle containing a [[Workspace]], its [[Scene|Scenes]], [[Theme]], and configuration — ready to install and use.

### Manifest
A declarative JSON file that describes the metadata, dependencies, permissions, and entry points of a [[Desktop Component]], [[Plugin]], or [[Theme]]. See [[Package Format]].

## References

- [[Aurora Philosophy]]
- [[Domain Model]]
