import { BaseComponent, IComponentManifest } from '@aurora/sdk';

export interface PomodoroConfig {
  workMinutes: number;
  breakMinutes: number;
}

export type TimerMode = 'work' | 'break';

export class PomodoroTimerComponent extends BaseComponent<PomodoroConfig> {
  private mode: TimerMode = 'work';
  private secondsRemaining: number;
  private isRunning: boolean = false;

  constructor(manifest: IComponentManifest, initialConfig?: Partial<PomodoroConfig>) {
    super(manifest, initialConfig);
    this.secondsRemaining = (this.config.workMinutes || 25) * 60;
  }

  protected getDefaultConfig(): PomodoroConfig {
    return {
      workMinutes: 25,
      breakMinutes: 5,
    };
  }

  public start(): void {
    this.isRunning = true;
  }

  public pause(): void {
    this.isRunning = false;
  }

  public reset(): void {
    this.isRunning = false;
    this.mode = 'work';
    this.secondsRemaining = this.config.workMinutes * 60;
  }

  public tick(): void {
    if (!this.isRunning) return;

    if (this.secondsRemaining > 0) {
      this.secondsRemaining--;
    } else {
      this.switchMode();
    }
  }

  private switchMode(): void {
    if (this.mode === 'work') {
      this.mode = 'break';
      this.secondsRemaining = this.config.breakMinutes * 60;
    } else {
      this.mode = 'work';
      this.secondsRemaining = this.config.workMinutes * 60;
    }
  }

  public getFormattedTime(): string {
    const mins = Math.floor(this.secondsRemaining / 60);
    const secs = this.secondsRemaining % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  public override render(): string {
    const title = this.mode === 'work' ? '🎯 Focus Time' : '☕ Break Time';
    return `
      <div class="aurora-pomodoro-timer" style="padding: 16px; font-family: sans-serif; background: rgba(30, 41, 59, 0.9); border-radius: 12px; color: #F8FAFC; text-align: center;">
        <div style="font-size: 14px; font-weight: 600; color: #6366F1;">${title}</div>
        <div style="font-size: 32px; font-weight: 800; margin: 8px 0; letter-spacing: 1px;">${this.getFormattedTime()}</div>
        <div style="display: flex; gap: 8px; justify-content: center;">
          <button style="padding: 6px 12px; background: #6366F1; color: white; border: none; border-radius: 6px;">${this.isRunning ? 'Pause' : 'Start'}</button>
          <button style="padding: 6px 12px; background: #334155; color: white; border: none; border-radius: 6px;">Reset</button>
        </div>
      </div>
    `;
  }
}
