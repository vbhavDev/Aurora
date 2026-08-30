# Building a Custom Desktop Component

This guide details how to create custom interactive widgets for the Aurora Desktop environment using `@aurora/sdk`.

---

## 1. Defining the Component Manifest (`manifest.json`)

Every component requires a manifest file defining metadata, dimensions, and permission bounds:

```json
{
  "id": "com.developer.my-widget",
  "name": "Custom Widget",
  "version": "1.0.0",
  "entry": "src/index.ts",
  "permissions": ["system:read"],
  "category": "productivity",
  "dimensions": {
    "minWidth": 200,
    "minHeight": 120,
    "defaultWidth": 300,
    "defaultHeight": 180
  }
}
```

---

## 2. Implementing the Component Logic (`src/index.ts`)

Extend `BaseComponent` from `@aurora/sdk`:

```typescript
import { BaseComponent, IComponentManifest } from '@aurora/sdk';

export interface MyWidgetConfig {
  title: string;
  themeColor: string;
}

export class MyCustomWidget extends BaseComponent<MyWidgetConfig> {
  protected getDefaultConfig(): MyWidgetConfig {
    return {
      title: 'Aurora Widget',
      themeColor: '#6366F1',
    };
  }

  public override render(): string {
    return `
      <div style="padding: 16px; background: ${this.config.themeColor}; color: white; border-radius: 8px;">
        <h3>${this.config.title}</h3>
        <p>Mounted inside Aurora Sandbox</p>
      </div>
    `;
  }
}
```

---

## 3. Lifecycle Hooks

`BaseComponent` provides lifecycle hooks for mounting and cleanup:

- `mount()`: Called when the component is attached to the desktop workspace.
- `unmount()`: Called when component is removed. Use to clear timers and interval subscriptions.
- `updateConfig(newConfig)`: Triggered on user configuration updates.
