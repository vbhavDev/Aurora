import { describe, it, expect, beforeEach } from 'vitest';
import { DesktopComponentManager } from '../src/component/DesktopComponentManager';
import { IDesktopComponent } from '@aurora/contracts';

describe('DesktopComponentManager', () => {
  let manager: DesktopComponentManager;
  let sampleComponents: IDesktopComponent[];

  beforeEach(() => {
    manager = new DesktopComponentManager();
    sampleComponents = [
      {
        id: 'comp_sys_mon',
        packageId: 'org.aurora.sysmon',
        name: 'System Monitor',
        layerId: 'layer_workspace',
        bounds: { x: 0, y: 0, width: 200, height: 400 },
        config: {},
        status: 'unmounted',
        restartCount: 0,
      },
    ];
  });

  it('should register and mount components', async () => {
    manager.registerComponents(sampleComponents);
    await manager.mountAll();

    const comp = manager.getComponent('comp_sys_mon');
    expect(comp?.status).toBe('running');
    expect(manager.getRunningComponents().length).toBe(1);
  });

  it('should handle component crash by auto-restarting container immediately', async () => {
    manager.registerComponents(sampleComponents);
    await manager.mountAll();

    const restarted = await manager.handleComponentCrash('comp_sys_mon');
    expect(restarted).toBe(true);

    const comp = manager.getComponent('comp_sys_mon');
    expect(comp?.status).toBe('running');
    expect(comp?.restartCount).toBe(1);
  });
});
