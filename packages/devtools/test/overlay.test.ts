import { describe, it, expect, beforeEach } from 'vitest';
import { DebugOverlay } from '../src/index';

describe('DebugOverlay', () => {
  let overlay: DebugOverlay;

  beforeEach(() => {
    overlay = new DebugOverlay(true);
  });

  it('should toggle visibility state', () => {
    expect(overlay.isHUDVisible()).toBe(true);
    overlay.hide();
    expect(overlay.isHUDVisible()).toBe(false);
    overlay.show();
    expect(overlay.isHUDVisible()).toBe(true);
  });

  it('should update HUD metrics and register component boundaries', () => {
    overlay.updateMetrics({ fps: 120, frameTimeMs: 8.3, drawCalls: 14, layerCount: 3 });

    overlay.registerComponentBounds({
      id: 'comp_1',
      x: 10,
      y: 20,
      width: 200,
      height: 150,
      visible: true,
    });

    const metrics = overlay.getMetrics();
    expect(metrics.fps).toBe(120);
    expect(metrics.componentCount).toBe(1);

    const bounds = overlay.getComponentBounds('comp_1');
    expect(bounds).toBeDefined();
    expect(bounds?.width).toBe(200);

    const hudText = overlay.renderHUD();
    expect(hudText).toContain('FPS: 120 (8.3 ms)');
    expect(hudText).toContain('Draw Calls: 14');
  });
});
