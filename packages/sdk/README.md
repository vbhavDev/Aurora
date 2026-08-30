# @aurora/sdk

## Purpose

Framework-independent developer API and contract bindings for building Aurora modules and hosts integrations.

## Responsibilities

- Expose unified, framework-agnostic client APIs.
- Provide contracts and typings for component loading lifecycle.
- Facilitate communication channels through underlying event and runtime systems.

## Dependencies

- `@aurora/shared`
- `@aurora/runtime`

## Public API

```typescript
export interface ComponentManifest {
  name: string;
  version: string;
  permissions: string[];
}

export interface IComponentFactory {
  create(manifest: ComponentManifest): any;
}
```

## Framework Adapters (Future Expansion)

Framework-specific adapters (such as Vue, Solid, React, and Svelte bindings) will be introduced in future packages, keeping the core SDK completely agnostic:

- `@aurora/sdk-react`
- `@aurora/sdk-vue`
- `@aurora/sdk-solid`
- `@aurora/sdk-svelte`
