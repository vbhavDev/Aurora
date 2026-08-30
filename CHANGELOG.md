# Aurora Desktop Platform — Changelog

All notable changes to the Aurora Desktop Platform will be documented in this file.

---

## [0.1.0-alpha] - 2026-08-31

### 🚀 Public Alpha Release

#### Core Architecture & Microkernel (Milestones 0 & 1)

- Initialized pnpm monorepo structure with Turbo build pipelines, strict TypeScript config, and ESLint / Prettier code standards.
- Built `@aurora/kernel` Lifecycle Manager, Microkernel Service Registry, System Health Telemetry observer, and Sandboxed Extension Container.

#### Platform Layer & OS Adaptation (Milestone 2)

- Built `@aurora/platform` native IPC bridge supporting cross-platform operating system abstractions for macOS, Windows, and Linux.
- Added platform capability checks and mock adapters for hardware device monitoring.

#### Rendering Engine & Surface Composition (Milestone 3)

- Implemented `@aurora/renderer` 60FPS Render Loop with delta-time throttling, spatial Coordinate Mapper, and Offscreen Surface Manager.

#### Runtime Workspace & Theme System (Milestone 4)

- Developed `@aurora/runtime` Window Manager, Scene Manager, Desktop Component Manager, and Theme Engine supporting dynamic design tokens (Light/Dark mode).

#### Software Development Kit & CLI Tooling (Milestone 5)

- Created `@aurora/sdk` featuring generic `BaseComponent` and `BasePlugin` base classes, `.aurora` package bundler, and manifest validators.
- Developed `@aurora/cli` (`aurora-cli init`, `lint`, `pack`, `dev`, `docs`).

#### Developer Experience & DevTools HUD (Milestone 6)

- Built `@aurora/devtools` featuring sub-500ms `HotReloadEngine`, remote Chrome DevTools Inspector Bridge, transparent Debug Overlay HUD (FPS/draw calls), heap profiler, and structured Log Console.

#### Desktop Components Suite (Milestone 7)

- Created `@aurora/components` standard widget suite:
  - **Clock Component**: Digital & analog display modes with timezone formatting.
  - **Weather Feed Component**: Feed-driven widget with °C/°F unit conversions.
  - **System Monitor Component**: Real-time CPU, RAM, GPU, and Network graphs.
  - **Media Controls Bar**: OS playback controller (`play`, `pause`, `seek`, `setVolume`).
  - **Launcher Component**: Spotlight-style app index & search filter.
  - **Calendar Component**: Localized event tracker.
  - **Suite Registry & Telemetry**: Enforced aggregate memory footprint < 60MB across all 6 mounted widgets.

#### Security & Public Alpha Packaging (Milestone 8)

- Added `ComponentSecurityVerifier` in `@aurora/sdk` for digital signature verification and SHA-256 anti-tamper checksum validation.
- Configured electron-builder cross-platform distribution pipelines (`.AppImage`, `.deb`, `.exe`, `.dmg`).
- Built Obsidian vault exporter tool (`aurora-cli docs`) and developer documentation portal (`docs/portal/`).
- Added example component repository (`examples/stock-ticker`, `examples/pomodoro-timer`) and developer onboarding tutorials (`docs/tutorials/`).
