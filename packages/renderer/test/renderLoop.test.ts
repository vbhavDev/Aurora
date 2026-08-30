import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { RenderLoop } from '../src/core/RenderLoop';

describe('RenderLoop', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should trigger render callbacks on frame tick', () => {
    const loop = new RenderLoop({ targetFps: 60 });
    const callback = vi.fn();
    loop.setCallback(callback);

    loop.start();
    expect(loop.isRunning).toBe(true);

    vi.advanceTimersByTime(50);
    expect(callback).toHaveBeenCalled();

    loop.stop();
    expect(loop.isRunning).toBe(false);
  });

  it('should transition into idle state when lazy ticking is enabled and no dirty events occur', () => {
    let mockTime = 1000;
    const loop = new RenderLoop({
      targetFps: 60,
      enableLazyTicking: true,
      idleTimeoutMs: 100,
      timeProvider: () => mockTime,
    });

    loop.start();
    expect(loop.isIdle).toBe(false);

    // Advance mock time past idle timeout without calling markDirty()
    mockTime += 150;
    vi.advanceTimersByTime(150);

    const stats = loop.getStats();
    expect(stats.isIdle).toBe(true);

    // Call markDirty and verify it wakes up instantly
    loop.markDirty();
    expect(loop.isIdle).toBe(false);

    loop.stop();
  });
});
