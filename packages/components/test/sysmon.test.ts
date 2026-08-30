import { describe, it, expect, beforeEach } from 'vitest';
import { SystemMonitorComponent } from '../src/index';

describe('SystemMonitorComponent', () => {
  let sysmon: SystemMonitorComponent;

  beforeEach(() => {
    sysmon = new SystemMonitorComponent(SystemMonitorComponent.MANIFEST);
  });

  it('should record hardware metrics and maintain historical snapshots', () => {
    sysmon.recordMetrics({ cpuUsagePercent: 45.2, ramUsagePercent: 60.1 });
    sysmon.recordMetrics({ cpuUsagePercent: 50.0, ramUsagePercent: 61.0 });

    const latest = sysmon.getMetrics();
    expect(latest.cpuUsagePercent).toBe(50.0);

    const history = sysmon.getHistory();
    expect(history.length).toBe(2);

    const html = sysmon.render();
    expect(html).toContain('CPU: 50%');
    expect(html).toContain('RAM: 61%');
  });
});
