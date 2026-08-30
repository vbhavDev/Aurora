import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentSuiteRegistry } from '../src/index';

describe('ComponentSuiteRegistry', () => {
  let registry: ComponentSuiteRegistry;

  beforeEach(() => {
    registry = new ComponentSuiteRegistry();
    registry.initializeDefaultSuite();
  });

  it('should initialize all 6 desktop components in suite', () => {
    const components = registry.getAllComponents();
    expect(components.length).toBe(6);

    expect(registry.getComponent('aurora.component.clock')).toBeDefined();
    expect(registry.getComponent('aurora.component.weather')).toBeDefined();
    expect(registry.getComponent('aurora.component.sysmon')).toBeDefined();
    expect(registry.getComponent('aurora.component.mediacontrols')).toBeDefined();
    expect(registry.getComponent('aurora.component.launcher')).toBeDefined();
    expect(registry.getComponent('aurora.component.calendar')).toBeDefined();
  });

  it('should mount all components simultaneously and enforce memory budget (< 60MB)', async () => {
    await registry.mountAll();
    const telemetry = registry.getMemoryTelemetry();

    expect(telemetry.componentCount).toBe(6);
    expect(telemetry.withinBudget).toBe(true);
    expect(telemetry.estimatedMemoryMB).toBeLessThan(60.0);

    await registry.unmountAll();
  });
});
