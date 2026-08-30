# Aurora Desktop Platform — v0.1.0-alpha Release Notes

We are thrilled to announce the **Public Alpha Release (v0.1.0-alpha)** of the **Aurora Desktop Platform**!

Aurora is a modern, modular desktop environment and component platform designed for extensibility, performance, and developer ergonomics.

---

## 📦 What's Included

### 1. Monorepo Core Packages

- `@aurora/kernel`: Microkernel service registry, lifecycle manager, and sandboxed containers.
- `@aurora/platform`: Cross-platform OS adapters for Linux, macOS, and Windows.
- `@aurora/renderer`: 60FPS surface composition engine and coordinate mapping.
- `@aurora/runtime`: Window management, desktop scenes, and theme engine.
- `@aurora/sdk`: Developer SDK for building custom components and plugins.
- `@aurora/devtools`: Live HUD, Chrome DevTools bridge, and hot-reloading.
- `@aurora/components`: Standard desktop widgets suite (Clock, Weather feed, System hardware monitor, Media controls, Launcher, Calendar).

### 2. Developer Tooling (`@aurora/cli`)

- `aurora-cli init`: Scaffold component, plugin, or theme projects.
- `aurora-cli dev`: Live reload canvas server (<500ms latency).
- `aurora-cli lint`: Manifest security and permission validation.
- `aurora-cli pack`: Bundle extension into signed `.aurora` archives.
- `aurora-cli docs`: Export Obsidian vault specs to developer documentation portals.

### 3. Installers & Binaries

- **Linux**: `.AppImage`, `.deb`
- **Windows**: `nsis` (`.exe`)
- **macOS**: `.dmg`

---

## 🛠️ Quick Start

```bash
# Clone the repository
git clone https://github.com/vbhavDev/Aurora.git
cd Aurora

# Install dependencies and build monorepo
pnpm install
pnpm run build

# Run all unit test suites
pnpm run test

# Launch Electron desktop host
pnpm --filter @aurora/host-desktop-electron start
```

---

## 📖 Documentation & Tutorials

- [Getting Started Guide](docs/tutorials/getting-started.md)
- [Building a Custom Component](docs/tutorials/building-a-component.md)
- [Building a Secure Plugin](docs/tutorials/building-a-plugin.md)
- [Example Ticker Extension](examples/stock-ticker)
- [Example Pomodoro Extension](examples/pomodoro-timer)
