---
title: Research: Wallpaper Engine
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - research
  - wallpaper-engine
---

# Research: Wallpaper Engine

## Overview

Wallpaper Engine is a closed-source Windows/Android application displaying interactive 2D/3D wallpapers.

## Strengths

- Performant WebGL, DirectX, and video canvas painting.
- Excellent auto-suspend routines when full-screen applications run.

## Weaknesses

- Windows-centric; lacks native Linux or macOS support.
- Limited interaction capabilities; designs are static wallpapers, not interface engines.

## Lessons for Aurora

- **Auto Throttling**: The [[Rendering Architecture]] must pause loops during gaming.
- **Direct Canvas Drawing**: Paint components cleanly, avoiding heavy OS window borders.

## Related Notes

- [[Rendering Architecture]]
- [[Desktop Experience]]
