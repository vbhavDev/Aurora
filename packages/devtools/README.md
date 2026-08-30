# @aurora/devtools

## Purpose

Diagnostic systems telemetry panels, overlay widgets, and profiling interfaces.

## Responsibilities

- Measure and print rendering frame times and engine draw counts.
- Provide console logger inspection panels for developer testing.
- Audit memory footprint and thread delays per component container.

## Dependencies

This package has references to the following workspace nodes:

- `@aurora/shared`
- `@aurora/sdk`

## Public API

The planned public signatures include:

```typescript
export class TelemetryPanel {
  mount(container: any): void;
  unmount(): void;
  getMetrics(): { fps: number; memory: number };
}
```

## Future Implementation

- Write unit testing suites for core functionality.
- Flesh out standard behaviors under designated files in `src/`.
- Ensure performance telemetry limits are maintained.
