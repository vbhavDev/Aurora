---
title: Theme
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - theme
  - design
---

# Theme

## Purpose

Define the Theme system that provides consistent visual styling across all [[Desktop Component|Desktop Components]] and [[Scene|Scenes]].

## Scope

Covers theme structure, token system, and application. SDK details are in [[Theme SDK]].

## Responsibilities

- Define design tokens (colours, typography, spacing, motion)
- Apply consistent styling to all [[Desktop Component|Desktop Components]]
- Support light/dark modes and user customisation
- Enable community-created themes via the [[Aurora Hub]]

## Key Concepts

### Design Token Architecture

```mermaid
graph TD
    TH[Theme Package] --> COL[Color Tokens]
    TH --> TYP[Typography Tokens]
    TH --> SPC[Spacing Tokens]
    TH --> MOT[Motion Tokens]
    TH --> ELV[Elevation Tokens]
    COL --> DC[Desktop Components]
    TYP --> DC
    SPC --> DC
    MOT --> DC
    ELV --> DC
```

### Token Categories

| Category | Examples | See |
|----------|----------|-----|
| Colour | `--primary`, `--surface`, `--text` | [[Color System]] |
| Typography | `--heading-1`, `--body`, `--mono` | [[Typography]] |
| Spacing | `--space-xs` through `--space-xl` | [[Component Guidelines]] |
| Motion | `--transition-fast`, `--ease-out` | [[Motion Design]] |
| Elevation | `--shadow-1`, `--shadow-2` | [[Component Guidelines]] |

### Theme Inheritance

Themes can extend a base theme, overriding only specific tokens. This enables variants (e.g., a "Nord" theme extending the default dark theme).

### Application

A [[Workspace]] declares its active Theme. All [[Desktop Component|Desktop Components]] within that workspace consume the theme's tokens — they never hard-code visual values.

## Internal Links

- [[Theme SDK]] — Building themes
- [[Color System]] — Colour principles
- [[Typography]] — Type system
- [[Motion Design]] — Animation principles

## Future Expansion

- Live theme editing in the UI
- Theme blending between scenes
- Time-of-day automatic theme switching

## References

- [[Domain Model]]
- [[Theme SDK]]
- [[Aurora Hub]]
- [[UX Principles]]
