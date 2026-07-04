---
title: Aurora AI
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - ai
  - intelligence
  - features
---

# Aurora AI

## Purpose
Outline the AI subsystem designed to help users generate layouts, manage controls, and build scripts.

## Scope
Covers LLM integration surfaces, developer assistants, localized models running parameters, and cloud model integrations.

## Responsibilities
- Assist user interaction without replacing human creativity.
- Safeguard computational resources while processing models.
- Abstract prompt construction mechanics away from components code.

## Key Concepts
- **Hybrid AI Model**: Running low-overhead models locally while passing complex generation runs to Cloud APIs.
- **Context Preservation**: Generating components structures matches current token structures.

```mermaid
graph TD
    UI[User Prompt] -->|Route| CORE[AI Controller]
    CORE -->|Low Overhead| LOC[Local Model - ONNX]
    CORE -->|Complex Layout| CLD[Cloud LLM API]
    LOC -->|Result| REND[Layout Generator]
    CLD -->|Result| REND
```

## Internal Links
- [[Scene Generation]]
- [[AI Components]]
- [[AI Roadmap]]
- [[Aurora Cloud]]

## Future Expansion
- Local vision models to extract wallpaper palette keys automatically.
- Continuous training hooks using system diagnostics telemetry.

## References
- [[System Architecture]]
- [[Aurora Philosophy]]\n