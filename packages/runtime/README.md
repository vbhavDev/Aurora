# @aurora/runtime

## Purpose

Coordination runtime managing workspaces, active scenes, layering logic, components sandboxes, and theme state variables.

## Responsibilities

- Load, validate, and parse active Workspace configuration folders.
- Track active Scene coordinate models and execute smooth repositioning animations.
- Instantiate and enforce permission boundaries for sandboxed Desktop Components.

## Dependencies

This package has references to the following workspace nodes:

- `@aurora/shared`
- `@aurora/kernel`

## Public API

The planned public signatures include:

```typescript
export interface Workspace {
  id: string;
  name: string;
  components: any[];
}
export class WorkspaceManager {
  loadWorkspace(path: string): Promise<Workspace>;
  activeWorkspace: Workspace | null;
}
```

## Future Implementation

- Write unit testing suites for core functionality.
- Flesh out standard behaviors under designated files in `src/`.
- Ensure performance telemetry limits are maintained.
