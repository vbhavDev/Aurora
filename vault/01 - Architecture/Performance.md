---
title: Performance
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - architecture
  - performance
  - optimization
---

# Performance

## Purpose

Establish performance principles, targets, and strategies that guide every subsystem in Aurora.

## Scope

Covers performance philosophy and measurable targets. Does not prescribe specific optimisations.

## Responsibilities

- Define performance budgets for all critical paths
- Establish measurement and monitoring practices
- Guide architectural decisions toward performance goals

## Performance Budgets

| Metric | Target | Critical Path |
|--------|--------|--------------|
| Cold start | < 200ms | [[Runtime Architecture]] boot |
| Scene switch | < 100ms | [[Scene]] transition |
| Frame rate | 60 FPS | [[Rendering Architecture]] |
| Frame budget | < 16ms | Paint + composite |
| Memory baseline | < 150 MB | Idle workspace |
| Plugin load | < 50ms | [[Plugin]] initialisation |
| Input latency | < 16ms | Event → visual update |

## Key Concepts

### Lazy Everything

Aurora loads resources on demand. [[Scene|Scenes]] not currently visible are suspended. [[Plugin|Plugins]] not in use are idle. [[Desktop Component|Desktop Components]] outside the viewport are not rendered.

### Dirty-Rect Rendering

The [[Rendering Architecture|Renderer]] only repaints regions that have changed, minimising GPU workload.

### Process Isolation

Heavy plugin computation runs in isolated processes, preventing the main thread from blocking. See [[Runtime Architecture]].

### Measurement

Every release is benchmarked against the performance budgets above. Regressions block the [[Release Process]].

## Future Expansion

- Automated performance regression CI
- User-facing performance dashboard
- Power consumption budgets for laptops
- Thermal throttling awareness

## References

- [[Aurora Philosophy]]
- [[Rendering Architecture]]
- [[Runtime Architecture]]
- [[Release Process]]
