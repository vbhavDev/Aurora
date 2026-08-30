import { describe, it, expect, beforeEach } from 'vitest';
import { HotReloadEngine } from '../src/index';

describe('HotReloadEngine', () => {
  let engine: HotReloadEngine;

  beforeEach(() => {
    engine = new HotReloadEngine(500);
  });

  it('should preserve and retrieve component state across reloads', () => {
    engine.preserveState('comp_clock', { count: 42, activeTab: 'settings' });
    const preserved = engine.getPreservedState('comp_clock');

    expect(preserved).toBeDefined();
    expect(preserved?.count).toBe(42);
    expect(preserved?.activeTab).toBe('settings');
  });

  it('should execute reload within latency budget (< 500ms)', async () => {
    let notified = false;
    engine.onReload((payload, result) => {
      notified = true;
      expect(payload.componentId).toBe('comp_widget');
      expect(result.success).toBe(true);
      expect(result.withinBudget).toBe(true);
      expect(result.latencyMs).toBeLessThan(500);
    });

    const res = await engine.reloadAsset({
      componentId: 'comp_widget',
      assetType: 'css',
      path: 'src/styles.css',
      content: '.widget { color: red; }',
      timestamp: Date.now(),
    });

    expect(res.success).toBe(true);
    expect(notified).toBe(true);
  });

  it('should fail gracefully on invalid payload', async () => {
    const res = await engine.reloadAsset({
      componentId: '',
      assetType: 'js',
      path: 'src/index.js',
      content: '',
      timestamp: Date.now(),
    });

    expect(res.success).toBe(false);
    expect(res.error).toBeDefined();
  });
});
