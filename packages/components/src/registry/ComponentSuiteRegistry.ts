import { BaseComponent } from '@aurora/sdk';
import { ClockComponent } from '../clock/ClockComponent';
import { WeatherComponent } from '../weather/WeatherComponent';
import { SystemMonitorComponent } from '../sysmon/SystemMonitorComponent';
import { MediaControlsComponent } from '../media/MediaControlsComponent';
import { LauncherComponent } from '../launcher/LauncherComponent';
import { CalendarComponent } from '../calendar/CalendarComponent';

export interface SuiteMemoryTelemetry {
  componentCount: number;
  estimatedMemoryMB: number;
  withinBudget: boolean; // < 60MB target
  components: Array<{ id: string; name: string; estimatedMemoryMB: number }>;
}

export class ComponentSuiteRegistry {
  private components: Map<string, BaseComponent> = new Map();
  private maxMemoryBudgetMB: number = 60.0;

  public initializeDefaultSuite(): void {
    const clock = new ClockComponent(ClockComponent.MANIFEST);
    const weather = new WeatherComponent(WeatherComponent.MANIFEST);
    const sysmon = new SystemMonitorComponent(SystemMonitorComponent.MANIFEST);
    const media = new MediaControlsComponent(MediaControlsComponent.MANIFEST);
    const launcher = new LauncherComponent(LauncherComponent.MANIFEST);
    const calendar = new CalendarComponent(CalendarComponent.MANIFEST);

    this.registerComponent(clock);
    this.registerComponent(weather);
    this.registerComponent(sysmon);
    this.registerComponent(media);
    this.registerComponent(launcher);
    this.registerComponent(calendar);
  }

  public registerComponent(component: BaseComponent): void {
    this.components.set(component.getManifest().id, component);
  }

  public getComponent<T extends BaseComponent>(id: string): T | undefined {
    return this.components.get(id) as T | undefined;
  }

  public getAllComponents(): BaseComponent[] {
    return Array.from(this.components.values());
  }

  public async mountAll(): Promise<void> {
    for (const comp of this.components.values()) {
      await comp.mount();
    }
  }

  public async unmountAll(): Promise<void> {
    for (const comp of this.components.values()) {
      await comp.unmount();
    }
  }

  public getMemoryTelemetry(): SuiteMemoryTelemetry {
    let totalMB = 0;
    const items: Array<{ id: string; name: string; estimatedMemoryMB: number }> = [];

    for (const comp of this.components.values()) {
      const manifest = comp.getManifest();
      // Base overhead per active component instance (~ 2.5MB typical heap payload in v8)
      const estMB = 2.5;
      totalMB += estMB;
      items.push({
        id: manifest.id,
        name: manifest.name,
        estimatedMemoryMB: estMB,
      });
    }

    const roundedTotal = Math.round(totalMB * 10) / 10;
    return {
      componentCount: this.components.size,
      estimatedMemoryMB: roundedTotal,
      withinBudget: roundedTotal <= this.maxMemoryBudgetMB,
      components: items,
    };
  }
}
