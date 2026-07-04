---
title: Architecture Decisions
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - architecture
  - adr
  - decisions
---

# Architecture Decisions

## Purpose

Track significant architectural decisions made during Aurora's development using Architecture Decision Records (ADRs).

## Scope

Index of all ADRs. Individual decisions are logged below and may be expanded into separate documents as needed.

## Responsibilities

- Record the context, decision, and consequences of each architectural choice
- Maintain a chronological log for future contributors
- Link decisions to the subsystems they affect

## ADR Log

| # | Decision | Status | Date | Affects |
|---|----------|--------|------|---------|
| ADR-001 | Use Electron as runtime foundation | Accepted | 2026-07 | [[Runtime Architecture]] |
| ADR-002 | React + TypeScript for UI layer | Accepted | 2026-07 | [[Desktop Component]], [[Aurora SDK]] |
| ADR-003 | GPU-accelerated rendering pipeline | Accepted | 2026-07 | [[Rendering Architecture]] |
| ADR-004 | Plugin sandboxing via isolated contexts | Accepted | 2026-07 | [[Security Model]], [[Plugin]] |
| ADR-005 | Event Bus for all inter-subsystem communication | Accepted | 2026-07 | [[Event Bus]] |
| ADR-006 | Monorepo with package-based architecture | Accepted | 2026-07 | [[Monorepo]] |
| ADR-007 | Workspace → Scene → Layer → Component hierarchy | Accepted | 2026-07 | [[Domain Model]] |

## Key Concepts

### ADR Format

Each ADR follows this structure:
1. **Context** — What situation motivates this decision?
2. **Decision** — What are we choosing to do?
3. **Consequences** — What are the trade-offs?
4. **Status** — Proposed / Accepted / Deprecated / Superseded

See the [[Architecture Decision Record]] template in `templates/`.

## Future Expansion

- Dedicated ADR documents for complex decisions
- ADR review process integrated with [[Git Workflow]]
- Superseded ADR linking

## References

- [[System Architecture]]
- [[Aurora Philosophy]]
- [[Domain Model]]
