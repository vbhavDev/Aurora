---
title: Automation
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - core
  - automation
  - workflow
---

# Automation

## Purpose

Define the Automation system that enables event-driven workflows and task automation within Aurora.

## Scope

Covers triggers, actions, and rule composition. Does not cover AI-driven automation (see [[Aurora AI]]).

## Responsibilities

- React to system events, user actions, and schedules
- Execute actions such as scene switching, component updates, and notifications
- Provide a rule-based interface for non-developers
- Support scripted automation for power users via [[Plugin SDK]]

## Key Concepts

### Trigger → Condition → Action

```mermaid
graph LR
    T[Trigger] --> C{Condition}
    C -->|Pass| A[Action]
    C -->|Fail| SKIP[Skip]
```

### Trigger Types

| Type | Example |
|------|---------|
| Time | "Every day at 9:00 AM" |
| System | "Battery below 20%" |
| Event | "Spotify starts playing" |
| Input | "Triple-click desktop" |
| API | "Webhook received" |

### Action Types

| Type | Example |
|------|---------|
| Scene | Switch to [[Scene]] "Focus Mode" |
| Component | Update [[Desktop Component]] data |
| Theme | Switch [[Theme]] to dark mode |
| System | Toggle Do Not Disturb |
| Notification | Display a toast message |

### Rule Composition

Rules can be chained. One action's completion can trigger another rule, enabling complex workflows without code.

### Plugin Automation

[[Plugin|Plugins]] can register custom triggers and actions through the [[Plugin SDK]], extending the automation vocabulary.

## Internal Links

- [[Event Bus]] — Trigger source
- [[Plugin]] — Custom triggers and actions
- [[Aurora AI]] — AI-powered automation

## Future Expansion

- Visual automation builder (node-based UI)
- Sharing automation recipes via [[Aurora Hub]]
- Natural-language automation via [[Aurora AI]]

## References

- [[Event Bus]]
- [[Plugin SDK]]
- [[Aurora AI]]
