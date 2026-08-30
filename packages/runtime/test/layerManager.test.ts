import { describe, it, expect, beforeEach } from 'vitest';
import { LayerManager } from '../src/layer/LayerManager';

describe('LayerManager', () => {
  let layerManager: LayerManager;

  beforeEach(() => {
    layerManager = new LayerManager();
  });

  it('should initialize default desktop layers in ascending zIndex order', () => {
    const layers = layerManager.getLayers();
    expect(layers.length).toBe(3);
    expect(layers[0].plane).toBe('background');
    expect(layers[1].plane).toBe('workspace');
    expect(layers[2].plane).toBe('hud');
    expect(layers[0].zIndex).toBeLessThan(layers[1].zIndex);
    expect(layers[1].zIndex).toBeLessThan(layers[2].zIndex);
  });

  it('should allow modifying layer visibility and opacity', () => {
    expect(layerManager.setLayerVisibility('layer_workspace', false)).toBe(true);
    expect(layerManager.getLayer('layer_workspace')?.visible).toBe(false);

    expect(layerManager.setLayerOpacity('layer_hud', 0.5)).toBe(true);
    expect(layerManager.getLayer('layer_hud')?.opacity).toBe(0.5);
  });
});
