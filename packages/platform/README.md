# @aurora/platform

## Purpose

Unified native OS abstraction adapter layer targeting Windows, Linux, and macOS platforms.

## Responsibilities

- Bridge platform-specific APIs (Win32, Cocoa AppKit, X11/Wayland).
- Manage native OS window creation and display dimensions polling.
- Listen to native keyboard, mouse, and system layout focus hooks.

## Dependencies

This package has references to the following workspace nodes:

- `@aurora/shared`
- `@aurora/kernel`

## Public API

The planned public signatures include:

```typescript
export interface PlatformInfo {
  os: 'windows' | 'linux' | 'macos';
  version: string;
}
export interface WindowOptions {
  width: number;
  height: number;
  transparent: boolean;
}
export abstract class PlatformAdapter {
  abstract getPlatformInfo(): PlatformInfo;
  abstract createWindow(opts: WindowOptions): any;
}
```

## Future Implementation

- Write unit testing suites for core functionality.
- Flesh out standard behaviors under designated files in `src/`.
- Ensure performance telemetry limits are maintained.
