---
title: Glossary
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - overview
  - terminology
---

# Glossary

## Overview

This document defines the canonical vocabulary used throughout the Aurora Desktop UI Engine project.

## Purpose

Ensure consistent naming conventions across documentation, codebase directories, public APIs, and developer extensions.

## Core Terminology

- **Aurora**: The overall Desktop UI Engine platform.
- **Aurora Kernel**: The non-UI-aware system infrastructure core.
- **Aurora Runtime**: The desktop-concept management layer (workspaces, scenes, components).
- **Aurora Renderer**: The independent graphics painting and composition subsystem.
- **Platform Layer**: The abstraction interface shielding the runtime from target OS API signatures.
- **Aurora SDK**: The unified public packages developers use to construct extensions.
- **Aurora CLI**: The developer command-line utility for building, packaging, and testing.
- **Desktop Component**: A modular, visual element composed within a scene.
- **Workspace**: A top-level experience configuration bundle holding multiple scenes.
- **Scene**: A specific layout mapping of desktop components.
- **Layer**: Z-sorted independent rendering planes.
- **Plugin**: An extensibility package providing logic or hardware bridges.
- **Theme**: A bundle containing design tokens and asset styles.

## Related Notes

- [[Vision]]
- [[System Architecture]]
