# 🌌 Aurora Desktop Platform

[![Release](https://img.shields.io/badge/release-v0.1.0--alpha-blue.svg)](RELEASE.md)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)](#building--running)
[![Monorepo](https://img.shields.io/badge/pnpm-workspaces-orange.svg)](#monorepo-structure)

**Aurora** is a modern, modular, cross-platform desktop UI engine and component platform built for performance, security, and developer ergonomics. Aurora provides a lightweight microkernel architecture, a 60FPS surface composition renderer, capability-gated extension sandboxing, and a comprehensive developer SDK.

---

## 🏗 Monorepo Architecture

Aurora is structured as a `pnpm` monorepo managed with Turborepo:

```
aurora/
├── packages/
│   ├── kernel/            # Microkernel core (Service Registry, Containers, Lifecycle)
│   ├── platform/          # Native OS abstraction layer (Linux, macOS, Windows)
│   ├── renderer/          # 60FPS surface composition & coordinate mapping engine
│   ├── runtime/           # Window management, desktop scenes, & theme engine
│   ├── sdk/               # Component & Plugin SDK + Security Verifier
│   ├── devtools/          # Live HUD overlay, DevTools bridge, & performance profiler
│   └── components/        # Standard widget suite (Clock, Weather, SysMon, Media, Launcher, Calendar)
├── tooling/
│   └── cli/               # Aurora CLI (aurora-cli init, dev, lint, pack, docs)
├── hosts/
│   └── desktop-electron/  # Electron Host application & installer bundler
├── examples/              # Sample extensions (stock-ticker, pomodoro-timer)
└── docs/                  # Developer tutorials & onboarding documentation
```

---

## 📋 Prerequisites & Requirements

Before setting up Aurora, ensure you have the following installed on your environment:

- **Node.js**: `^18.18.0` or `>=20.0.0`
- **pnpm**: `>=8.0.0` (Recommended: `pnpm@9.x`)
- **Git**: `>=2.30.0`
- **OS**: Linux (Ubuntu/Debian, Fedora, Arch), macOS (12+), or Windows (10/11)

---

## ⚡️ Quick Start & Installation

### 1. Clone the Repository

```bash
git clone https://github.com/aurora-desktop/aurora.git
cd aurora
```

### 2. Install Dependencies

Install all monorepo dependencies using `pnpm`:

```bash
pnpm install
```

---

## 🛠 Building & Running

### Build All Monorepo Packages

To compile all core packages, CLI tools, components, and hosts in dependency order:

```bash
pnpm run build
```

### Run Type Checking

Validate TypeScript types across the entire monorepo:

```bash
pnpm run typecheck
```

### Run Linting

Lint source files with ESLint:

```bash
pnpm run lint
```

### Run Test Suite

Run unit and integration tests across all packages using Vitest:

```bash
pnpm run test
```

### Format Code

Format codebase with Prettier:

```bash
pnpm run format
```

---

## 🚀 Running the Desktop Application

### Launch Host in Development Mode

To start the Aurora Electron Desktop host with live hot-reloading:

```bash
pnpm --filter @aurora/host-desktop-electron run dev
```

---

## 📦 Packaging Cross-Platform Installers

Aurora uses `electron-builder` to compile standalone cross-platform installers into `hosts/desktop-electron/dist-installer/`:

```bash
# Build installers for current operating system
pnpm --filter @aurora/host-desktop-electron run dist

# Target Linux (.AppImage, .deb)
pnpm --filter @aurora/host-desktop-electron run dist:linux

# Target Windows (.exe NSIS installer)
pnpm --filter @aurora/host-desktop-electron run dist:win

# Target macOS (.dmg)
pnpm --filter @aurora/host-desktop-electron run dist:mac
```

---

## 🧰 Developer CLI (`aurora-cli`)

The `@aurora/cli` tool streamlines extension development:

```bash
# Build CLI tool
pnpm --filter @aurora/cli run build

# Link CLI globally (optional)
cd tooling/cli && pnpm link --global

# Available Commands:
aurora-cli init      # Scaffold new component, plugin, or theme project
aurora-cli dev       # Launch live reload canvas server (<500ms latency)
aurora-cli lint      # Validate extension manifest & permission declarations
aurora-cli pack      # Package component into signed .aurora archive
aurora-cli docs      # Export Obsidian markdown vault to developer docs site
```

---

## 🧩 Example Extension Repositories

Explore reference extension implementations in the `examples/` directory:

- **`examples/stock-ticker`**: Network-gated live stock market ticker component.
- **`examples/pomodoro-timer`**: Stateful productivity timer widget.

Build and test example extensions:

```bash
pnpm --filter "@aurora/example-*" test
```

---

## 📚 Documentation & Onboarding

Detailed developer guides and release notes are available in the repository:

- 🟢 [Getting Started Guide](docs/tutorials/getting-started.md)
- 🧩 [Building a Desktop Component](docs/tutorials/building-a-component.md)
- 🔌 [Building a Background Plugin](docs/tutorials/building-a-plugin.md)
- 🚀 [Public Alpha Release Notes](RELEASE.md)
- 📜 [Changelog](CHANGELOG.md)

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
