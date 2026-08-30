# Getting Started with Aurora

Welcome to the **Aurora Desktop Platform** developer onboarding guide. This tutorial will guide you through setting up your environment, installing the `@aurora/cli` tooling, and scaffolding your first desktop extension.

---

## Prerequisites

- **Node.js**: `v20.0.0` or higher
- **pnpm**: `v9.0.0` or higher
- **Git**: Installed and configured

---

## 1. Installing Aurora CLI

You can install the official Aurora CLI globally or execute it via `npx`:

```bash
pnpm add -g @aurora/cli
# Or run directly via CLI
aurora-cli --help
```

---

## 2. Scaffolding a New Desktop Component

To scaffold a new widget using standard templates:

```bash
aurora-cli init component --name my-desktop-widget
```

This generates the following directory structure:

```
my-desktop-widget/
├── manifest.json
├── package.json
└── src/
    └── index.ts
```

---

## 3. Developing and Packaging

Start local live-reloading during component development:

```bash
aurora-cli dev --dir ./my-desktop-widget
```

Validate and compile the extension archive:

```bash
aurora-cli lint --dir ./my-desktop-widget
aurora-cli pack --source ./my-desktop-widget --output my-widget.aurora
```
