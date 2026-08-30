---
title: Component Guidelines
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - design
  - component
---

# Component Guidelines

## Overview

Component Guidelines outline spacing rules, padding dimensions, and border shapes for visual elements.

## Purpose

Help UI designers construct interfaces that look unified, clean, and fit correctly within layout coordinates.

## Standard Token Dimensions

- `--grid-gap`: 16px default spacing between components.
- `--card-padding`: 16px inner text boundaries margin.
- `--card-radius`: 12px corner rounding.
- `--border-weight`: 1px solid separator.

```
+----------------------------------------+
|  Component Container Frame             |
|  +----------------------------------+  |
|  |  Content Area                    |  |
|  |  (Inner Padding: 16px)           |  |
|  +----------------------------------+  |
|  (Outer Radius: 12px)                  |
+----------------------------------------+
```

## Related Notes

- [[UX Principles]]
- [[Color System]]
