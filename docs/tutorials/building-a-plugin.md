# Building a Secure Aurora Plugin

Plugins extend the platform kernel with headless background services, data feeds, and hardware integrations.

---

## 1. Plugin Architecture

Aurora plugins execute inside sandboxed process boundaries with capability-gated file system and IPC access.

```typescript
import { BasePlugin, IPluginContext } from '@aurora/sdk';

export class WeatherDataPlugin extends BasePlugin {
  public override async initialize(context: IPluginContext): Promise<void> {
    await super.initialize(context);
    this.logger.info('WeatherDataPlugin initialized');
  }

  public async fetchForecast(city: string) {
    // Capability-checked network request
    return { city, temperature: 22, condition: 'Sunny' };
  }

  public override async shutdown(): Promise<void> {
    this.logger.info('WeatherDataPlugin shut down cleanly');
  }
}
```

---

## 2. Capability Permissions

Plugin manifests specify required hardware/network permissions:

- `network:fetch`: HTTP/Websocket requests.
- `storage:scoped`: Access scoped sandbox directory.
- `hardware:sensors`: CPU/RAM/GPU telemetry reading.
