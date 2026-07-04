---
title: Event Bus
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - events
  - communication
---

# Event Bus

## Purpose

Define the Event Bus as the central communication backbone connecting all Aurora subsystems.

## Scope

Covers event flow, namespacing, and subscription model. Does not cover implementation (IPC, pub/sub library choice).

## Responsibilities

- Route events between the [[Runtime Architecture|Aurora Runtime]], [[Plugin|Plugins]], [[Desktop Component|Desktop Components]], and [[Automation]]
- Enforce namespace isolation between plugins
- Support synchronous and asynchronous delivery
- Provide event logging for debugging

## Key Concepts

### Event Flow

```mermaid
graph LR
    PROD[Producer] -->|emit| BUS((Event Bus))
    BUS -->|deliver| SUB1[Subscriber A]
    BUS -->|deliver| SUB2[Subscriber B]
    BUS -->|log| LOG[Event Log]
```

### Event Anatomy

| Field | Description |
|-------|-------------|
| `namespace` | Source subsystem (e.g., `aurora.scene`, `plugin.weather`) |
| `type` | Event name (e.g., `scene.activated`, `data.updated`) |
| `payload` | Typed data associated with the event |
| `timestamp` | When the event was emitted |
| `source` | Identifier of the emitting entity |

### Namespacing

Events are namespaced to prevent collisions. Core events use the `aurora.*` namespace. [[Plugin|Plugins]] use `plugin.<id>.*`. [[Desktop Component|Desktop Components]] use `component.<id>.*`.

### Subscription

Subscribers register interest in specific event patterns. Wildcard subscriptions (e.g., `aurora.scene.*`) are supported for monitoring.

## Internal Links

- [[Runtime Architecture]] — Event Bus host
- [[Plugin]] — Plugin events
- [[Desktop Component]] — Component events
- [[Automation]] — Trigger source

## Future Expansion

- Event replay for debugging
- Cross-device events via [[Aurora Cloud]]
- Event schema validation

## References

- [[Runtime Architecture]]
- [[Security Model]]
- [[Automation]]
