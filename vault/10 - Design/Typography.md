---
title: Typography
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - design
  - typography
  - fonts
---

# Typography

## Purpose
Define font configurations, rendering rules, and structural scale maps used to display text.

## Scope
Covers base font families, size maps, letter-spacing targets, and font scale categories.

## Responsibilities
- Keep text readable across different resolutions (e.g. 4K monitor vs. 1080p laptop).
- Enforce fallback fonts to avoid unstyled text layout shifts.
- Maintain a clear typographic hierarchy.

## Typographic Hierarchy

| Token | Size | Weight | Line Height | Application |
|-------|------|--------|-------------|-------------|
| `--heading-1` | 32px | Bold (700) | 1.2 | Main Title |
| `--heading-2` | 20px | Semi-Bold (600) | 1.3 | Subtitle |
| `--body` | 14px | Regular (400) | 1.5 | General Text |
| `--mono` | 13px | Medium (500) | 1.4 | Code, Data |

## Internal Links
- [[Theme]]
- [[Component Guidelines]]
- [[Accessibility]]
- [[Theme SDK]]

## Future Expansion
- Dynamically downloaded font assets package format.
- OpenType feature toggles documentation.

## References
- [[UX Principles]]
- [[Coding Standards]]\n