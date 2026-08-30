import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DesktopRenderer } from '../src/DesktopRenderer';
import { IRenderTarget, RenderScene } from '@aurora/contracts';

describe('DesktopRenderer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should initialize renderer with mock canvas target', () => {
    const renderer = new DesktopRenderer();
    expect(renderer.isInitialized).toBe(false);

    const mockCtx = {
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
    };

    const target: IRenderTarget = {
      id: 'test_target',
      width: 1920,
      height: 1080,
      pixelRatio: 1.0,
      canvas: {},
      context: mockCtx,
    };

    renderer.init(target);
    expect(renderer.isInitialized).toBe(true);

    const scene: RenderScene = {
      id: 'scene_main',
      backgroundColor: '#1e1e2e',
      rootNodes: [
        {
          id: 'card_node',
          x: 50,
          y: 50,
          width: 300,
          height: 200,
          zIndex: 1,
          style: {
            backgroundColor: '#313244',
            borderColor: '#89b4fa',
            borderWidth: 2,
            opacity: 0.9,
          },
        },
      ],
    };

    renderer.render(scene);
    vi.advanceTimersByTime(50);

    const stats = renderer.getStats();
    expect(stats.activeSurfaces).toBeGreaterThan(0);
    expect(stats.drawCalls).toBeGreaterThan(0);

    renderer.destroy();
    expect(renderer.isInitialized).toBe(false);
  });
});
