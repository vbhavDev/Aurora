import { BaseComponent, IComponentManifest } from '@aurora/sdk';

export interface SystemMonitorConfig {
  refreshRateMs: number;
  showGPU: boolean;
  showNetwork: boolean;
}

export interface SystemMetricsSnapshot {
  cpuUsagePercent: number;
  ramUsagePercent: number;
  usedRamGB: number;
  totalRamGB: number;
  gpuUsagePercent?: number;
  networkInKBps: number;
  networkOutKBps: number;
  timestamp: number;
}

export class SystemMonitorComponent extends BaseComponent<SystemMonitorConfig> {
  public static readonly MANIFEST: IComponentManifest = {
    id: 'aurora.component.sysmon',
    name: 'System Hardware Monitor',
    version: '1.0.0',
    description: 'Visual hardware utilization graphs monitoring CPU, RAM, GPU, and Network.',
    author: 'Aurora Team',
    entry: 'src/index.ts',
    dimensions: {
      minWidth: 220,
      minHeight: 140,
      defaultWidth: 320,
      defaultHeight: 200,
    },
    category: 'system',
    permissions: ['system:metrics'],
  };

  private currentSnapshot: SystemMetricsSnapshot = {
    cpuUsagePercent: 15.4,
    ramUsagePercent: 42.1,
    usedRamGB: 6.7,
    totalRamGB: 16.0,
    gpuUsagePercent: 8.2,
    networkInKBps: 128.4,
    networkOutKBps: 34.2,
    timestamp: Date.now(),
  };

  private history: SystemMetricsSnapshot[] = [];
  private maxHistorySize: number = 30;

  protected getDefaultConfig(): SystemMonitorConfig {
    return {
      refreshRateMs: 1000,
      showGPU: true,
      showNetwork: true,
    };
  }

  public recordMetrics(snapshot: Partial<SystemMetricsSnapshot>): SystemMetricsSnapshot {
    this.currentSnapshot = {
      ...this.currentSnapshot,
      ...snapshot,
      timestamp: Date.now(),
    };

    this.history.push(this.currentSnapshot);
    if (this.history.length > this.maxHistorySize) {
      this.history.shift();
    }

    return this.currentSnapshot;
  }

  public getMetrics(): SystemMetricsSnapshot {
    return { ...this.currentSnapshot };
  }

  public getHistory(): SystemMetricsSnapshot[] {
    return [...this.history];
  }

  public render(): string {
    const config = this.getConfig();
    const m = this.currentSnapshot;

    const lines = [
      `<div class="sysmon-widget">`,
      `  <div class="metric cpu">CPU: ${m.cpuUsagePercent}%</div>`,
      `  <div class="metric ram">RAM: ${m.ramUsagePercent}% (${m.usedRamGB} GB / ${m.totalRamGB} GB)</div>`,
    ];

    if (config.showGPU && m.gpuUsagePercent !== undefined) {
      lines.push(`  <div class="metric gpu">GPU: ${m.gpuUsagePercent}%</div>`);
    }

    if (config.showNetwork) {
      lines.push(
        `  <div class="metric net">NET: ↓ ${m.networkInKBps} KB/s | ↑ ${m.networkOutKBps} KB/s</div>`
      );
    }

    lines.push(`</div>`);
    return lines.join('\n');
  }
}
