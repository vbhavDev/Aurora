import { IFrameStats } from '@aurora/contracts';

export type RenderCallback = (deltaTimeMs: number) => void;

export interface RenderLoopOptions {
  targetFps?: number;
  enableLazyTicking?: boolean;
  idleTimeoutMs?: number;
  timeProvider?: () => number;
}

/**
 * High-precision frame timing regulator with lazy ticking idle throttling.
 */
export class RenderLoop {
  private _targetFps: number;
  private _frameIntervalMs: number;
  private _enableLazyTicking: boolean;
  private _idleTimeoutMs: number;
  private _getTime: () => number;

  private _isRunning = false;
  private _isIdle = false;
  private _isDirty = true;
  private _timerId?: any;

  private _lastFrameTime = 0;
  private _lastDirtyTime = 0;
  private _frameCount = 0;
  private _drawCallsCount = 0;
  private _currentFps = 0;
  private _currentFrameTimeMs = 0;

  private _callback?: RenderCallback;

  constructor(options: RenderLoopOptions = {}) {
    this._targetFps = options.targetFps || 60;
    this._frameIntervalMs = 1000 / this._targetFps;
    this._enableLazyTicking = options.enableLazyTicking ?? true;
    this._idleTimeoutMs = options.idleTimeoutMs || 2000;
    this._getTime =
      options.timeProvider ||
      (() => (typeof performance !== 'undefined' ? performance.now() : Date.now()));
  }

  public setCallback(callback: RenderCallback): void {
    this._callback = callback;
  }

  public markDirty(): void {
    this._isDirty = true;
    this._lastDirtyTime = this._getTime();
    if (this._isIdle) {
      this._isIdle = false;
    }
  }

  public recordDrawCalls(count: number): void {
    this._drawCallsCount = count;
  }

  public start(): void {
    if (this._isRunning) {
      return;
    }
    this._isRunning = true;
    this._isDirty = true;
    const now = this._getTime();
    this._lastFrameTime = now;
    this._lastDirtyTime = now;
    this.scheduleNextTick();
  }

  public stop(): void {
    this._isRunning = false;
    if (this._timerId !== undefined) {
      clearTimeout(this._timerId);
      this._timerId = undefined;
    }
  }

  public get isRunning(): boolean {
    return this._isRunning;
  }

  public get isIdle(): boolean {
    return this._isIdle;
  }

  public getStats(activeSurfacesCount: number = 1): IFrameStats {
    return {
      fps: Math.round(this._currentFps),
      frameTimeMs: Number(this._currentFrameTimeMs.toFixed(2)),
      drawCalls: this._drawCallsCount,
      activeSurfaces: activeSurfacesCount,
      isIdle: this._isIdle,
      frameCount: this._frameCount,
    };
  }

  private scheduleNextTick(): void {
    if (!this._isRunning) {
      return;
    }

    // Determine interval: standard vs idle throttled interval
    const interval = this._isIdle ? 1000 : this._frameIntervalMs;

    this._timerId = setTimeout(() => {
      this.tick();
    }, interval);
  }

  private tick(): void {
    if (!this._isRunning) {
      return;
    }

    const now = this._getTime();
    const deltaTimeMs = now - this._lastFrameTime;

    // Check idle threshold if lazy ticking is enabled
    if (this._enableLazyTicking && !this._isDirty) {
      if (now - this._lastDirtyTime >= this._idleTimeoutMs) {
        this._isIdle = true;
      }
    }

    // Execute render callback if dirty or waking up
    if (this._isDirty || !this._isIdle) {
      if (this._callback) {
        try {
          this._callback(deltaTimeMs);
        } catch {
          // Suppress callback failure from stopping render loop
        }
      }
      this._frameCount++;
      this._isDirty = false;
    }

    // Update telemetry counters
    this._currentFrameTimeMs = deltaTimeMs;
    this._currentFps = deltaTimeMs > 0 ? 1000 / deltaTimeMs : this._targetFps;
    this._lastFrameTime = now;

    this.scheduleNextTick();
  }
}
