---
title: Aurora CLI
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - sdk
  - cli
---

# Aurora CLI

## Purpose

Provide a command-line interface to construct, bundle, test, and analyze Aurora extensions.

## Scope

Covers project template generators, compiler runs, package validators, and installer setups.

## Responsibilities

- Scaffold new themes, plugins, and components layouts structures.
- Compile and compress source files into the native package format.
- Run static security audits checking for insecure permissions configurations.

## Core Commands

```
aurora-cli init [component|plugin|theme] --name "MyWidget"
aurora-cli build --production
aurora-cli lint --manifest-check
aurora-cli pack --output my-widget.aurora
```

## Future Expansion

- Automated bundle tests running on isolated docker containers.

## References

- [[Package Format]]
- [[Coding Standards]]
