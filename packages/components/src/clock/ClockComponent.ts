import { BaseComponent, IComponentManifest } from '@aurora/sdk';

export interface ClockConfig {
  mode: 'digital' | 'analog';
  timezone: string; // e.g. 'UTC', 'America/New_York', 'Europe/London'
  use24Hour: boolean;
  showSeconds: boolean;
}

export interface ClockState {
  formattedTime: string;
  hours: number;
  minutes: number;
  seconds: number;
  period?: 'AM' | 'PM';
  timezone: string;
}

export class ClockComponent extends BaseComponent<ClockConfig> {
  public static readonly MANIFEST: IComponentManifest = {
    id: 'aurora.component.clock',
    name: 'Desktop Clock',
    version: '1.0.0',
    description: 'Digital and analog desktop clock widget with multi-timezone support.',
    author: 'Aurora Team',
    entry: 'src/index.ts',
    dimensions: {
      minWidth: 150,
      minHeight: 80,
      defaultWidth: 220,
      defaultHeight: 120,
    },
    category: 'utilities',
    permissions: ['system:time'],
  };

  private timerId?: ReturnType<typeof setInterval>;
  private currentState: ClockState = {
    formattedTime: '',
    hours: 0,
    minutes: 0,
    seconds: 0,
    timezone: 'UTC',
  };

  protected getDefaultConfig(): ClockConfig {
    return {
      mode: 'digital',
      timezone: 'UTC',
      use24Hour: true,
      showSeconds: true,
    };
  }

  public async mount(): Promise<void> {
    await super.mount();
    this.tick();
    this.timerId = setInterval(() => this.tick(), 1000);
  }

  public async unmount(): Promise<void> {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = undefined;
    }
    await super.unmount();
  }

  public tick(): ClockState {
    const config = this.getConfig();
    const now = new Date();

    let hours: number;
    let minutes: number;
    let seconds: number;

    try {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: config.timezone,
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        hour12: false,
      });

      const parts = formatter.formatToParts(now);
      hours = parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10);
      minutes = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
      seconds = parseInt(parts.find((p) => p.type === 'second')?.value || '0', 10);
    } catch (_err) {
      hours = now.getUTCHours();
      minutes = now.getUTCMinutes();
      seconds = now.getUTCSeconds();
    }

    let displayHours = hours;
    let period: 'AM' | 'PM' | undefined = undefined;

    if (!config.use24Hour) {
      period = hours >= 12 ? 'PM' : 'AM';
      displayHours = hours % 12 || 12;
    }

    const pad = (num: number) => String(num).padStart(2, '0');
    let timeStr = `${config.use24Hour ? pad(displayHours) : String(displayHours)}:${pad(minutes)}`;
    if (config.showSeconds) {
      timeStr += `:${pad(seconds)}`;
    }
    if (period) {
      timeStr += ` ${period}`;
    }

    this.currentState = {
      formattedTime: timeStr,
      hours,
      minutes,
      seconds,
      period,
      timezone: config.timezone,
    };

    return this.currentState;
  }

  public getState(): ClockState {
    return { ...this.currentState };
  }

  public render(): string {
    const config = this.getConfig();
    const state = this.currentState;

    if (config.mode === 'analog') {
      const secDeg = (state.seconds / 60) * 360;
      const minDeg = ((state.minutes + state.seconds / 60) / 60) * 360;
      const hourDeg = (((state.hours % 12) + state.minutes / 60) / 12) * 360;
      return `<div class="clock-analog" data-tz="${state.timezone}"><div class="hand hour" style="transform: rotate(${hourDeg}deg)"></div><div class="hand min" style="transform: rotate(${minDeg}deg)"></div><div class="hand sec" style="transform: rotate(${secDeg}deg)"></div></div>`;
    }

    return `<div class="clock-digital" data-tz="${state.timezone}"><span class="time">${state.formattedTime}</span></div>`;
  }
}
