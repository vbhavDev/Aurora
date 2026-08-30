---
title: Package Format
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - sdk
  - packaging
---

# Package Format

## Purpose

Define the file container structure and manifest schemas used to distribute Aurora extensions.

## Scope

Applies to compressed archive layouts (`.aurora` files) and json manifest configurations.

## Responsibilities

- Enforce uniform directory configurations in output archives.
- Validate permission configurations schemas during installations.
- Protect package integrity via signature keys.

## Archive Layout

```
+------------------------------------------+
|  my-component.aurora                     |
|  +------------------------------------+  |
|  |  manifest.json (Metadata & Perms)  |  |
|  |  dist/index.js (Compiled Logic)    |  |
|  |  assets/icon.png (Visual Icon)      |  |
|  +------------------------------------+  |
+------------------------------------------+
```

## Future Expansion

- Differential download updates support.

## References

- [[CLI|Aurora CLI]]
- [[Security Model]]
