---
title: Research: Unreal Engine
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - research
  - unreal-engine
---

# Research: Unreal Engine

## Overview

Unreal Engine is a high-performance 3D graphics creation package.

## Strengths

- Advanced scene-graph systems organizing child assets.
- Fast z-order layering composition.

## Weaknesses

- Massive CPU/GPU footprints; not suitable for lightweight desktop widgets.

## Lessons for Aurora

- **Graph Nodes Layouts**: Maintain workspaces as structural layout graphs.
- **Ticks Scheduling**: Coordinate rendering frame draws to match layout update events.

## Related Notes

- [[Workspace System]]
- [[Layer System]]
