---
title: Color System
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - design
  - colors
  - palette
---

# Color System

## Purpose
Define color rules, contrast boundaries, and semantic token mappings to ensure legible rendering.

## Scope
Covers base palette mappings, functional state indicators, contrast targets (WCAG), and dark/light modes.

## Responsibilities
- Guarantee clear text visibility over arbitrary wallpapers.
- Map semantic values (warning, error, success) consistently.
- Manage glassmorphic opacity variables.

## Theme Token Structure

```mermaid
graph TD
    BASE[Base Palette] --> SEM[Semantic Mappings]
    BASE --> GLASS[Glassmorphic Opacity]
    SEM --> PRIMARY[--primary: #00FFCC]
    SEM --> TEXT[--text: #FFFFFF]
    GLASS --> BACK[--glass-background: rgba]
```

## Core Semantic Tokens
- `--primary`: Highlight interactive areas (default: emerald neon).
- `--surface-overlay`: Translucent backing behind text (default: dark charcoal with 70% opacity).
- `--error`: Warning blocks or diagnostic panels (default: crimson red).

## Internal Links
- [[Theme]]
- [[Component Guidelines]]
- [[Accessibility]]
- [[Theme SDK]]

## Future Expansion
- Automatic contrast adjusting based on background brightness.
- System accent color extraction.

## References
- [[UX Principles]]
- [[Platform Layer]]\n