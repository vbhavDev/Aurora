import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { KernelScheduler } from '../src/scheduler/KernelScheduler';

describe('KernelScheduler — schedule()', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should call task repeatedly at the given interval', () => {
    const scheduler = new KernelScheduler();
    const task = vi.fn();

    scheduler.schedule(task, 100);

    vi.advanceTimersByTime(350);
    expect(task).toHaveBeenCalledTimes(3); // 100ms, 200ms, 300ms

    scheduler.dispose();
  });

  it('cancel function stops the interval', () => {
    const scheduler = new KernelScheduler();
    const task = vi.fn();

    const cancel = scheduler.schedule(task, 100);

    vi.advanceTimersByTime(250);
    expect(task).toHaveBeenCalledTimes(2);

    cancel();
    vi.advanceTimersByTime(300);
    expect(task).toHaveBeenCalledTimes(2); // stopped

    scheduler.dispose();
  });

  it('cancel is idempotent — calling it multiple times is safe', () => {
    const scheduler = new KernelScheduler();
    const cancel = scheduler.schedule(vi.fn(), 100);

    expect(() => {
      cancel();
      cancel();
      cancel();
    }).not.toThrow();

    scheduler.dispose();
  });

  it('activeIntervalCount reflects active intervals', () => {
    const scheduler = new KernelScheduler();

    expect(scheduler.activeIntervalCount).toBe(0);

    const c1 = scheduler.schedule(vi.fn(), 100);
    const c2 = scheduler.schedule(vi.fn(), 200);

    expect(scheduler.activeIntervalCount).toBe(2);

    c1();
    expect(scheduler.activeIntervalCount).toBe(1);

    c2();
    expect(scheduler.activeIntervalCount).toBe(0);

    scheduler.dispose();
  });

  it('should throw RangeError when intervalMs <= 0', () => {
    const scheduler = new KernelScheduler();

    expect(() => scheduler.schedule(vi.fn(), 0)).toThrow(RangeError);
    expect(() => scheduler.schedule(vi.fn(), -100)).toThrow(RangeError);

    scheduler.dispose();
  });

  it('a task that throws does not kill the interval', () => {
    const scheduler = new KernelScheduler();
    let callCount = 0;

    scheduler.schedule(() => {
      callCount++;
      throw new Error('task error');
    }, 100);

    expect(() => vi.advanceTimersByTime(300)).not.toThrow();
    expect(callCount).toBe(3);

    scheduler.dispose();
  });
});

describe('KernelScheduler — delay()', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should call task once after the given delay', () => {
    const scheduler = new KernelScheduler();
    const task = vi.fn();

    scheduler.delay(task, 200);

    vi.advanceTimersByTime(199);
    expect(task).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(task).toHaveBeenCalledOnce();

    scheduler.dispose();
  });

  it('delay(0) calls task on the next tick', () => {
    const scheduler = new KernelScheduler();
    const task = vi.fn();

    scheduler.delay(task, 0);

    vi.advanceTimersByTime(0);
    expect(task).toHaveBeenCalledOnce();

    scheduler.dispose();
  });

  it('activePendingCount decrements after task executes', () => {
    const scheduler = new KernelScheduler();

    scheduler.delay(vi.fn(), 100);
    scheduler.delay(vi.fn(), 200);

    expect(scheduler.activePendingCount).toBe(2);

    vi.advanceTimersByTime(100);
    expect(scheduler.activePendingCount).toBe(1);

    vi.advanceTimersByTime(100);
    expect(scheduler.activePendingCount).toBe(0);

    scheduler.dispose();
  });

  it('should throw RangeError when delayMs < 0', () => {
    const scheduler = new KernelScheduler();

    expect(() => scheduler.delay(vi.fn(), -1)).toThrow(RangeError);

    scheduler.dispose();
  });

  it('a task that throws in delay does not propagate the error', () => {
    const scheduler = new KernelScheduler();

    scheduler.delay(() => {
      throw new Error('delayed crash');
    }, 50);

    expect(() => vi.advanceTimersByTime(100)).not.toThrow();

    scheduler.dispose();
  });
});

describe('KernelScheduler — lifecycle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('dispose() cancels all active intervals', () => {
    const scheduler = new KernelScheduler();
    const task = vi.fn();

    scheduler.schedule(task, 100);
    scheduler.schedule(task, 200);

    vi.advanceTimersByTime(100);
    expect(task).toHaveBeenCalledTimes(1);

    scheduler.dispose();

    vi.advanceTimersByTime(1000);
    expect(task).toHaveBeenCalledTimes(1); // no more calls
  });

  it('dispose() cancels all pending timeouts', () => {
    const scheduler = new KernelScheduler();
    const task = vi.fn();

    scheduler.delay(task, 500);
    scheduler.dispose();

    vi.advanceTimersByTime(1000);
    expect(task).not.toHaveBeenCalled();
  });

  it('dispose() is idempotent', () => {
    const scheduler = new KernelScheduler();

    expect(() => {
      scheduler.dispose();
      scheduler.dispose();
    }).not.toThrow();
  });

  it('schedule() after dispose() is a silent no-op', () => {
    const scheduler = new KernelScheduler();
    scheduler.dispose();

    const task = vi.fn();
    const cancel = scheduler.schedule(task, 100);

    vi.advanceTimersByTime(500);
    expect(task).not.toHaveBeenCalled();

    cancel(); // should not throw
  });

  it('delay() after dispose() is a silent no-op', () => {
    const scheduler = new KernelScheduler();
    scheduler.dispose();

    const task = vi.fn();
    scheduler.delay(task, 100);

    vi.advanceTimersByTime(500);
    expect(task).not.toHaveBeenCalled();
  });

  it('isDisposed reflects disposal state', () => {
    const scheduler = new KernelScheduler();
    expect(scheduler.isDisposed).toBe(false);
    scheduler.dispose();
    expect(scheduler.isDisposed).toBe(true);
  });
});
