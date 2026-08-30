import { describe, it, expect, beforeEach } from 'vitest';
import { PerformanceProfiler, IMemoryLeakAlert } from '../src/index';

describe('PerformanceProfiler', () => {
  let profiler: PerformanceProfiler;

  beforeEach(() => {
    profiler = new PerformanceProfiler(20.0);
  });

  it('should measure execution time of tagged lifecycles', async () => {
    profiler.startProfile('render_clock', 'lifecycle');
    await new Promise((r) => setTimeout(r, 15));
    const measurement = profiler.endProfile('render_clock');

    expect(measurement).toBeDefined();
    expect(measurement?.id).toBe('render_clock');
    expect(measurement?.durationMs).toBeGreaterThanOrEqual(10);
  });

  it('should detect memory growth and trigger leak alert', () => {
    let alertEmitted: IMemoryLeakAlert | undefined;
    profiler.onMemoryLeakAlert((alert) => {
      alertEmitted = alert;
    });

    profiler.recordMemorySnapshot(100, 200);
    profiler.recordMemorySnapshot(110, 200);
    profiler.recordMemorySnapshot(125, 200);
    profiler.recordMemorySnapshot(140, 200);
    profiler.recordMemorySnapshot(160, 200); // 60% growth over window

    expect(alertEmitted).toBeDefined();
    expect(alertEmitted?.severity).toBe('critical');
    expect(alertEmitted?.growthPercentage).toBeGreaterThanOrEqual(50);
  });
});
