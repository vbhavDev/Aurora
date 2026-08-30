---
title: Research: Electron
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - research
  - electron
---

# Research: Electron

## Overview

Electron is a framework packing Chromium and Node.js into a cross-platform desktop wrapper.

## Strengths

- Fast UI rendering using standard React and web tools.
- Consistent layouts presentation across target platforms.

## Weaknesses

- High memory usage footprint per running instance.
- Large compiler binary output files.

## Lessons for Aurora

- **Multi-Tenant Windows**: Force components to compile within unified layouts to avoid multiple running processes.
- **Sandbox IPC**: Never expose raw Node.js backend calls to visual canvases.

## Related Notes

- [[Runtime Architecture]]
- [[Security Model]]
