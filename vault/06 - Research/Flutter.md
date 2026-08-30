---
title: Research: Flutter
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - research
  - flutter
---

# Research: Flutter

## Overview

Flutter compiles visual interfaces by painting widgets directly onto a blank GPU-accelerated canvas.

## Strengths

- Absolute pixel consistency across platforms.
- High performance animations scheduling.

## Weaknesses

- Integrating external web technologies is difficult.
- Lacks native OS desktop integration support.

## Lessons for Aurora

- **Unified Viewports**: Treat the desktop layout like a gaming viewport.
- **Framerate Scheduling**: Coordinate repaint loops directly with GPU clocks.

## Related Notes

- [[Rendering Architecture]]
- [[Motion Design]]
