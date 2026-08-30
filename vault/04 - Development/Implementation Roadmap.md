---
title: Aurora V1 Implementation Roadmap
status: Draft
version: 1.0
owner: Aurora Core Team
updated: 2026-07-05
tags:
  - development
  - roadmap
  - planning
---

# Aurora V1 Implementation Roadmap

## Overview

This document defines the master engineering roadmap for the Aurora project. It serves as the strategic layout and implementation guide for building the Aurora Desktop UI Engine from day one until the first public alpha release.

To maintain system integrity, the development timeline is structured from the inside out: establishing core infrastructure before visual abstractions, and validating the performance of low-level modules before introducing developer interfaces. By dividing the pipeline into logical, self-contained milestones, we ensure the codebase remains stable, testable, and runnable at every phase of the project lifecycle.

---

## Development Principles

The development of Aurora is guided by the following core engineering principles:

- **Build Core-Outward**: Never build UI before infrastructure. Focus first on the [[Kernel]] and [[Platform Layer]], then the [[Rendering Architecture|Renderer]], followed by the [[Runtime]], and finally the [[Aurora SDK]] and [[CLI]].
- **Releasable Milestones**: Every milestone must end with a stable, compiled, and runnable build. Avoid leaving subsystems in broken states between milestones.
- **Modularity over Shortcuts**: Do not bypass established interface boundaries. If two subsystems need to communicate, use the central [[Event Bus]] rather than direct imports or global state hacks.
- **Independent Testability**: Every subsystem (e.g. the configuration manager, theme engine, or input router) must be testable in isolation through mock interfaces before integration.
- **Documentation-First Development**: Design specs and API signatures must be documented and linked within this vault before writing production code.
- **Strict Performance Budgets**: Telemetry and profiling benchmarks must be monitored at each phase to ensure the system targets remain under the 50MB memory and 1% CPU utilization thresholds.

---

## Milestone Timeline

```mermaid
gantt
    title Aurora V1 Development Phases
    dateFormat  YYYY-MM
    section Core Infrastructure
    Milestone 0: Foundation     :active, M0, 2026-07, 1m
    Milestone 1: Kernel         :M1, after M0, 2m
    Milestone 2: Platform Layer  :M2, after M1, 2m
    section Visuals & Runtime
    Milestone 3: Renderer       :M3, after M2, 2m
    Milestone 4: Runtime        :M4, after M3, 2m
    section SDK & Tooling
    Milestone 5: SDK            :M5, after M4, 2m
    Milestone 6: Dev Experience  :M6, after M5, 1m
    section Release Verification
    Milestone 7: Core Components:M7, after M6, 2m
    Milestone 8: Public Alpha   :M8, after M7, 1m
```

---

### Milestone 0: Project Foundation

Establish the workspace structure, developer environment, and pipeline automation guidelines to support monorepo scalability.

#### Deliverables

- **Monorepo setup**: Configure the pnpm workspace layout defined in [[Monorepo]].
- **Tooling configuration**: Initialize linting (ESLint), formatting (Prettier), and TypeScript rules.
- **CI pipeline**: Establish GitHub Actions workflow to typecheck, lint, and run tests on every commit.
- **Documentation**: Finalize the core Obsidian vault structure and guidelines.
- **Git workflow**: Enforce pull request templates, branch naming configurations, and code review rules.

#### Acceptance Criteria

- Code changes cannot be merged to the main branch without passing the linting and typechecking CI tasks.
- A dummy TypeScript package within the monorepo must compile successfully.
- Contributor documentation in [[Contributing]] is complete and actionable.

#### Dependencies

- None.

#### Exit Criteria

- Clean main branch with all project folders set up and CI gates active.

---

### Milestone 1: Aurora Kernel

Build the non-UI system core, implementing service registries, event routing, and configurations tracking.

#### Deliverables

- **Application lifecycle manager**: Manage runtime startup, state ticks, and safe shutdown.
- **Dependency injection container**: Resolve module dependencies dynamically at startup.
- **Service registry**: Expose centralized access endpoints to core services.
- **Event Bus**: Implement the high-performance event loop router described in [[Event Bus]].
- **Configuration manager**: Load, parse, and save local JSON configuration files.
- **Logger**: Implement structured file and console logging routines.
- **Scheduler**: Coordinate time-delayed and recurring background execution ticks.
- **Module loader**: Mount compiled library files dynamically.
- **State manager**: Manage the immutable state database representing system states.

#### Acceptance Criteria

- The [[Event Bus]] must process and dispatch 100,000 JSON packets in under 100ms.
- The DI container must flag circular references during compilation.
- The Kernel must initialize, execute a scheduled logging event, and shut down cleanly without leaking memory.

#### Dependencies

- **Milestone 0** (Project Foundation)

#### Exit Criteria

- Complete test coverage for the DI container and Event Bus. A compiled, headless CLI boot test must pass.

---

### Milestone 2: Platform Layer

Abstract target Operating System (OS) interfaces, providing unified wrappers for native calls.

#### Deliverables

- **Windows Adapter**: Win32 window hooking and device query handles.
- **Linux Adapter**: X11/Wayland connection wrappers and D-Bus interfaces.
- **macOS Adapter**: Cocoa AppKit bridge.
- **Window creation abstraction**: Generic window surface allocator.
- **Display detection manager**: Unified multi-monitor resolution and coordinate grid tracking.
- **Native event handling**: Route system OS events (focus, resolution changes, input triggers) to the Kernel.

#### Acceptance Criteria

- Creating a window via the Platform Layer must work on Windows, Linux, and macOS using identical function calls.
- Multi-monitor setups must report accurate coordinate bounding rects to the display manager.
- Native keyboard and mouse events must compile into unified event packets.

#### Dependencies

- **Milestone 1** (Aurora Kernel)

#### Exit Criteria

- Successful compilation and automated execution of the platform test suite across all three OS platforms.

---

### Milestone 3: Aurora Renderer

Implement the GPU-accelerated drawing surface, decoupling frame composition from system logic loops.

#### Deliverables

- **Render loop**: Setup low-overhead animation tick schedules synchronized with GPU monitors (V-Sync).
- **GPU pipeline**: Configure WebGL/Skia composition pipelines.
- **Surface manager**: Manage transparent desktop windows mapping.
- **Composition engine**: Implement layering compilation and window overlay effects.
- **Frame scheduler**: Prioritize painting tasks to avoid UI blocking.
- **Transparency manager**: Native transparency and composition blur support.
- **Animations foundation**: High-performance transition animations routines.

#### Acceptance Criteria

- Render a constant 60 FPS visual canvas containing multiple animating items with under 2% CPU usage.
- Background wallpapers must blur smoothly beneath active layers.
- Pausing the render loop must trigger when full-screen applications take focus.

#### Dependencies

- **Milestone 2** (Platform Layer)

#### Exit Criteria

- GPU accelerated compositing engine running inside transparent desktop surfaces.

---

### Milestone 4: Aurora Runtime

Coordinate visual desktop elements, linking them to system core states.

#### Deliverables

- **Workspace Manager**: Parse and coordinate active desktop layout packages defined in [[Workspace System]].
- **Scene Manager**: Orchestrate components layouts activation and scene transitions defined in [[Scene System]].
- **Layer Manager**: Control canvas z-order depths as specified in [[Layer System]].
- **Desktop Component Manager**: Control component window allocations and sandbox environments.
- **Window Manager**: Mount visual layers underneath user application windows.
- **Theme Manager**: Inject CSS properties variables to rendering canvases.
- **Animation Manager**: Schedule coordinates switches transitions.

#### Acceptance Criteria

- Successfully load a workspace JSON configuration and mount desktop component frames to target layer heights.
- Switch scenes within 250ms while animating components layout positions.
- A crashed desktop component container must restart immediately without affecting the remaining layout.

#### Dependencies

- **Milestone 3** (Aurora Renderer)

#### Exit Criteria

- Complete runtime engine coordinating workspace setups, scenes changes, and layer mappings.

---

### Milestone 5: Aurora SDK

Provide developer toolkits, CLI tools, and compiler configurations for building custom extensions.

#### Deliverables

- **Component SDK**: Expose React component structures and hooks bindings defined in [[Component SDK]].
- **Plugin SDK**: Expose background worker bindings defined in [[Plugin SDK]].
- **Theme SDK**: Expose styling tokens schemas defined in [[Theme SDK]].
- **CLI**: Generate new templates and bundle projects as described in [[CLI]].
- **Package Format**: Enforce archive validation rules as specified in [[Package Format]].

#### Acceptance Criteria

- The CLI must validate, compile, and package a demo component into a secure `.aurora` zip file.
- React hooks inside components must establish real-time state connections to the [[Event Bus]].
- Unapproved package formats or invalid manifests must fail verification during installations.

#### Dependencies

- **Milestone 4** (Aurora Runtime)

#### Exit Criteria

- SDK packages published locally to the monorepo; CLI commands functional for template generations and packaging.

---

### Milestone 6: Developer Experience

Deliver diagnostics tools and profiling overlays to support creator workflows.

#### Deliverables

- **Hot reload**: Dynamic reload of CSS and JS modules inside active desktop canvases.
- **Dev Tools integration**: Bridge Chrome DevTools panels to sandboxed component containers.
- **Debug overlay**: Transparent system HUD printing current FPS, draw calls, and layout boundaries.
- **Performance profiling**: Track memory metrics and thread execution times per component.
- **Logging viewer**: Local UI console displaying Kernel logs.
- **CLI improvements**: Local hot reload emulation environment.

#### Acceptance Criteria

- Editing a component file must update the rendering canvas within 500ms without restarting the core app.
- The debug overlay must report accurate rendering frame times.
- System metrics telemetry must alert developers if a component leaks memory.

#### Dependencies

- **Milestone 5** (Aurora SDK)

#### Exit Criteria

- Diagnostic HUD functional; CLI emulator fully supporting local testing.

---

### Milestone 7: First Desktop Components

Build and validate the core suite of desktop components using the Component SDK.

#### Deliverables

- **Clock**: Digital/analog widget with timezone parameters.
- **Weather**: Feed-driven weather display utilizing secure plugin queries.
- **System Monitor**: Visual hardware utilization graphs (CPU, RAM, GPU, Network).
- **Media Controls**: Media playing hooks interacting with target host OS players.
- **Launcher**: Quick application search and file launcher bar.
- **Calendar**: Localized event schedules tracking.

#### Acceptance Criteria

- All components must load simultaneously, occupying less than 60MB of aggregate memory.
- The system monitor must report hardware values matching native system logs.
- Spacing, colors, and layout sizes must adapt instantly to active theme switches.

#### Dependencies

- **Milestone 6** (Developer Experience)

#### Exit Criteria

- Standard component package bundle completed, tested, and marked ready for release.

---

### Milestone 8: Public Alpha

Verify and package the platform for early public testers and extension developers.

#### Deliverables

- **Installer configurations**: Cross-platform installer compilation.
- **Documentation portal**: Export Obsidian vault specs to developer-facing markdown sites.
- **Example components repository**: Clear reference codes for community creators.
- **Tutorial guides**: Onboarding instructions for component and plugin creation.
- **System testing**: Cross-platform QA validation runs.
- **Release notes**: Structured changelog as described in [[Release Process]].

#### Acceptance Criteria

- The installer must place the runtime cleanly across target OS machines.
- Unsigned or corrupted components must fail security checks upon initialization.
- Developer documentation must cover setting up the environment, compiling, and running a component.

#### Dependencies

- **Milestone 7** (First Desktop Components)

#### Exit Criteria

- Compiled installers published to GitHub release channels; core documentation site launched.

---

## Dependency Graph

```mermaid
graph TD
    M0[Milestone 0: Project Foundation] --> M1[Milestone 1: Aurora Kernel]
    M1 --> M2[Milestone 2: Platform Layer]
    M2 --> M3[Milestone 3: Aurora Renderer]
    M3 --> M4[Milestone 4: Aurora Runtime]
    M4 --> M5[Milestone 5: Aurora SDK]
    M5 --> M6[Milestone 6: Developer Experience]
    M6 --> M7[Milestone 7: First Desktop Components]
    M7 --> M8[Milestone 8: Public Alpha]

    style M0 fill:#f9f,stroke:#333,stroke-width:2px
    style M1 fill:#ccf,stroke:#333,stroke-width:2px
    style M2 fill:#ccf,stroke:#333,stroke-width:2px
    style M3 fill:#cfc,stroke:#333,stroke-width:2px
    style M4 fill:#cfc,stroke:#333,stroke-width:2px
    style M5 fill:#ffc,stroke:#333,stroke-width:2px
    style M6 fill:#ffc,stroke:#333,stroke-width:2px
    style M7 fill:#fcc,stroke:#333,stroke-width:2px
    style M8 fill:#fcc,stroke:#333,stroke-width:2px
```

---

## Estimated Engineering Order

The milestones are sequenced to establish logical layers before visual presentations:

1. **Kernel before Platform**: The [[Platform Layer]] needs to dispatch native system events (like input changes or device modifications). The [[Kernel]]'s [[Event Bus]] must exist to route these events.
2. **Platform before Renderer**: The [[Rendering Architecture|Aurora Renderer]] requires target drawing windows and hardware contexts (like OpenGL/WebGL surfaces) created by the Platform Layer.
3. **Renderer before Runtime**: The [[Runtime|Aurora Runtime]] needs a functional drawing layer to mount, position, and transition workspaces, scenes, and component surfaces.
4. **Runtime before SDK**: The SDK exposes APIs and hooks (e.g. state observers or window handlers) that require backing services in the Runtime to act upon.
5. **SDK before Components**: We cannot write clean, standard desktop components without the typings, rules, and packaging validations provided by the SDK and CLI.

---

## Technical Risks

| Milestone          | Technical Risk                                                                                   | Mitigation Strategy                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| **M1: Kernel**     | IPC bottlenecks on the Event Bus under high layout update frequencies.                           | Implement non-blocking event loops and size constraints on payloads.               |
| **M2: Platform**   | Inconsistent window clipping behaviors across varying Linux compositor targets (X11 vs Wayland). | Abstract compositor-specific adapters; implement fallback window placement checks. |
| **M3: Renderer**   | High GPU usage during transparency composition blurs.                                            | Implement dynamic render suspension when layout changes are idle.                  |
| **M4: Runtime**    | Sandbox memory overhead from spawning independent rendering targets.                             | Share a unified Chromium process context for components sharing permissions.       |
| **M5: SDK**        | Security sandbox bypasses via unvalidated manifest permissions.                                  | Implement rigorous schema checks in the CLI pack command.                          |
| **M6: Dev Exp**    | Hot reloading causing state corruption inside components.                                        | Track and restore state snapshots using the Kernel state manager.                  |
| **M7: Components** | High CPU overhead from bad third-party metrics queries.                                          | Cache hardware metrics queries at the Kernel level.                                |
| **M8: Alpha**      | Installer installation blockages from target OS anti-virus rules.                                | Set up cryptographic code-signing keys for release packages.                       |

---

## Success Criteria

For the V1 release, success is defined by:

- **Platform Stability**: The core engine must run continuously for 48 hours without memory leaks or crashes.
- **Resource Footprint**: The idle engine package (Kernel + Runtime + Renderer) stays under 50MB of RAM and 1% CPU utilization on reference systems.
- **Drawing Performance**: Layout transitions and system monitor graphs render at a solid 60 FPS on standard desktop environments.
- **Security Boundary**: Unauthorized or unmanifested API requests from sandboxed components are flagged and blocked.
- **Developer DX**: Scaffold-to-compile workflows take less than 10 seconds using the CLI.

---

## Future Milestones

Speculative V2 milestones are out of scope for V1 and will only be developed once the core engine reaches general stability:

- **Marketplace Platform**: Speculative plugin and theme registry described in [[Marketplace]].
- **Cloud Integration**: Speculative multi-device configuration synchronization detailed in [[Cloud]].
- **AI-assisted layout generation**: Prompt-to-Scene compiler spec outlined in [[AI]].
- **Mobile companion app**: Remote dashboard viewer allowing users to monitor systems from separate devices.
- **Collaboration**: Remote team editing rooms for co-building experiences layouts.
