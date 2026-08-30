# @aurora/testing

## Purpose

Test execution drivers, simulation mock pipelines, and state emitters.

## Responsibilities

- Mock operating system and display properties in headless tests environments.
- Inject mock user input events (clicks, keypresses) into rendering channels.
- Simulate Event Bus message cascades to audit race conditions.

## Dependencies

This package has references to the following workspace nodes:

- `@aurora/shared`

## Public API

The planned public signatures include:

```typescript
export class MockPlatformAdapter {
  getPlatformInfo(): any;
  createWindow(): any;
}
export function runIntegrationTestSuite(engineInstance: any): Promise<boolean>;
```

## Future Implementation

- Write unit testing suites for core functionality.
- Flesh out standard behaviors under designated files in `src/`.
- Ensure performance telemetry limits are maintained.
