export interface MemorySnapshot {
  timestamp: number;
  heapUsedMB: number;
  heapTotalMB: number;
  externalMB?: number;
}

export interface ProfileMeasurement {
  id: string;
  category: string;
  durationMs: number;
  startTime: number;
  endTime: number;
}

export interface IMemoryLeakAlert {
  componentId?: string;
  severity: 'warning' | 'critical';
  growthPercentage: number;
  initialHeapMB: number;
  currentHeapMB: number;
  message: string;
  timestamp: number;
}

export type LeakAlertCallback = (alert: IMemoryLeakAlert) => void;

export class PerformanceProfiler {
  private memorySnapshots: MemorySnapshot[] = [];
  private activeTimers: Map<string, { startTime: number; category: string }> = new Map();
  private measurements: ProfileMeasurement[] = [];
  private alertListeners: Set<LeakAlertCallback> = new Set();
  private leakThresholdPercent: number = 20.0; // 20% heap growth threshold over window

  constructor(leakThresholdPercent: number = 20.0) {
    this.leakThresholdPercent = leakThresholdPercent;
  }

  public setLeakThreshold(thresholdPercent: number): void {
    this.leakThresholdPercent = thresholdPercent;
  }

  public startProfile(id: string, category: string = 'component'): void {
    this.activeTimers.set(id, {
      startTime: performance.now(),
      category,
    });
  }

  public endProfile(id: string): ProfileMeasurement | undefined {
    const timer = this.activeTimers.get(id);
    if (!timer) return undefined;

    const endTime = performance.now();
    const durationMs = Math.round((endTime - timer.startTime) * 100) / 100;
    this.activeTimers.delete(id);

    const measurement: ProfileMeasurement = {
      id,
      category: timer.category,
      durationMs,
      startTime: timer.startTime,
      endTime,
    };

    this.measurements.push(measurement);
    return measurement;
  }

  public recordMemorySnapshot(
    heapUsedMB: number,
    heapTotalMB: number,
    externalMB?: number
  ): MemorySnapshot {
    const snapshot: MemorySnapshot = {
      timestamp: Date.now(),
      heapUsedMB,
      heapTotalMB,
      externalMB,
    };

    this.memorySnapshots.push(snapshot);
    this.checkMemoryLeaks();
    return snapshot;
  }

  public onMemoryLeakAlert(callback: LeakAlertCallback): () => void {
    this.alertListeners.add(callback);
    return () => {
      this.alertListeners.delete(callback);
    };
  }

  public getMemorySnapshots(): MemorySnapshot[] {
    return [...this.memorySnapshots];
  }

  public getMeasurements(category?: string): ProfileMeasurement[] {
    if (!category) return [...this.measurements];
    return this.measurements.filter((m) => m.category === category);
  }

  public clear(): void {
    this.memorySnapshots = [];
    this.measurements = [];
    this.activeTimers.clear();
  }

  private checkMemoryLeaks(): void {
    if (this.memorySnapshots.length < 3) return;

    const window = this.memorySnapshots.slice(-5);
    const initial = window[0].heapUsedMB;
    const latest = window[window.length - 1].heapUsedMB;

    if (initial <= 0) return;

    const growthPercent = ((latest - initial) / initial) * 100;

    if (growthPercent >= this.leakThresholdPercent) {
      const severity = growthPercent >= this.leakThresholdPercent * 2 ? 'critical' : 'warning';
      const alert: IMemoryLeakAlert = {
        severity,
        growthPercentage: Math.round(growthPercent * 10) / 10,
        initialHeapMB: initial,
        currentHeapMB: latest,
        message: `Detected steady heap growth of ${Math.round(growthPercent)}% over last ${window.length} samples. Possible memory leak.`,
        timestamp: Date.now(),
      };

      for (const listener of this.alertListeners) {
        try {
          listener(alert);
        } catch (err) {
          console.error('Error in LeakAlertCallback:', err);
        }
      }
    }
  }
}
