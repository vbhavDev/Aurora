import { IScheduler } from '@aurora/contracts';
import { IDisposable } from '@aurora/contracts';

/**
 * A concrete, disposable implementation of IScheduler for the Aurora Kernel.
 *
 * Design decisions:
 * - Uses native setInterval / setTimeout — no external scheduler library needed.
 * - Tracks every active timer handle so dispose() can cancel all of them
 *   without leaking timers across test suites or engine restarts.
 * - schedule() returns a cancel function matching the IScheduler contract.
 * - A cancelled timer's handle is immediately removed from the tracking set
 *   to prevent unbounded set growth during long-running sessions.
 * - After dispose(), all new schedule/delay calls are silently no-ops.
 */
export class KernelScheduler implements IScheduler, IDisposable {
  private readonly _intervals = new Set<ReturnType<typeof setInterval>>();
  private readonly _timeouts = new Set<ReturnType<typeof setTimeout>>();
  private _isDisposed = false;

  /**
   * Schedule a task to run repeatedly at the given interval.
   *
   * @param task       - The function to call on each interval tick.
   * @param intervalMs - Delay between invocations in milliseconds. Must be > 0.
   * @returns A cancel function. Calling it more than once is safe (idempotent).
   */
  public schedule(task: () => void, intervalMs: number): () => void {
    if (this._isDisposed) {
      return () => {};
    }

    if (intervalMs <= 0) {
      throw new RangeError(`KernelScheduler.schedule: intervalMs must be > 0, got ${intervalMs}`);
    }

    const handle = setInterval(() => {
      try {
        task();
      } catch {
        // Individual task errors must not kill the interval.
      }
    }, intervalMs);

    this._intervals.add(handle);

    let cancelled = false;
    return () => {
      if (cancelled) return;
      cancelled = true;
      clearInterval(handle);
      this._intervals.delete(handle);
    };
  }

  /**
   * Execute a task once after a given delay.
   *
   * @param task    - The function to call after the delay.
   * @param delayMs - Delay in milliseconds. Must be >= 0.
   */
  public delay(task: () => void, delayMs: number): void {
    if (this._isDisposed) {
      return;
    }

    if (delayMs < 0) {
      throw new RangeError(`KernelScheduler.delay: delayMs must be >= 0, got ${delayMs}`);
    }

    const handle = setTimeout(() => {
      this._timeouts.delete(handle);
      try {
        task();
      } catch {
        // Swallow so the engine's event loop is not disrupted.
      }
    }, delayMs);

    this._timeouts.add(handle);
  }

  /**
   * Cancel all active intervals and timeouts, then mark the scheduler as disposed.
   * Subsequent calls to schedule() and delay() will be no-ops.
   * Idempotent — safe to call multiple times.
   */
  public dispose(): void {
    if (this._isDisposed) {
      return;
    }
    this._isDisposed = true;

    for (const handle of this._intervals) {
      clearInterval(handle);
    }
    this._intervals.clear();

    for (const handle of this._timeouts) {
      clearTimeout(handle);
    }
    this._timeouts.clear();
  }

  /**
   * Returns the number of currently active scheduled intervals.
   * Useful for diagnostics and testing.
   */
  public get activeIntervalCount(): number {
    return this._intervals.size;
  }

  /**
   * Returns the number of currently pending delayed tasks.
   * Useful for diagnostics and testing.
   */
  public get activePendingCount(): number {
    return this._timeouts.size;
  }

  /**
   * Whether this scheduler has been disposed.
   */
  public get isDisposed(): boolean {
    return this._isDisposed;
  }
}
