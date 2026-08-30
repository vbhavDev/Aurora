# @aurora/shared

## Purpose

Common utilities, helpers, type declarations, and configuration schemas shared across all Aurora packages.

## Responsibilities

- Provide common helper methods (objects, arrays, strings parsing).
- Expose central TypeScript type definitions for the entire monorepo.
- Export standard JSON schema parsers for configuration schemas.

## Dependencies

This package has references to the following workspace nodes:

- None.

## Public API

The planned public signatures include:

```typescript
export interface VersionInfo {
  major: number;
  minor: number;
  patch: number;
}
export function parseVersion(versionStr: string): VersionInfo;
```

## Future Implementation

- Write unit testing suites for core functionality.
- Flesh out standard behaviors under designated files in `src/`.
- Ensure performance telemetry limits are maintained.
