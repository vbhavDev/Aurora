import { BaseComponent, IComponentManifest } from '@aurora/sdk';

export interface CalendarEvent {
  id: string;
  title: string;
  dateISO: string; // YYYY-MM-DD
  time?: string; // HH:mm
  color?: string;
}

export interface CalendarConfig {
  firstDayOfWeek: 0 | 1; // 0 = Sunday, 1 = Monday
  viewMode: 'month' | 'week' | 'day';
}

export class CalendarComponent extends BaseComponent<CalendarConfig> {
  public static readonly MANIFEST: IComponentManifest = {
    id: 'aurora.component.calendar',
    name: 'Localized Calendar Widget',
    version: '1.0.0',
    description: 'Localized event schedule tracker desktop widget.',
    author: 'Aurora Team',
    entry: 'src/index.ts',
    dimensions: {
      minWidth: 240,
      minHeight: 220,
      defaultWidth: 320,
      defaultHeight: 280,
    },
    category: 'productivity',
    permissions: ['storage:read', 'storage:write'],
  };

  private events: Map<string, CalendarEvent> = new Map();
  private selectedDateISO: string = new Date().toISOString().split('T')[0];

  protected getDefaultConfig(): CalendarConfig {
    return {
      firstDayOfWeek: 1,
      viewMode: 'month',
    };
  }

  public setSelectedDate(dateISO: string): void {
    this.selectedDateISO = dateISO;
  }

  public getSelectedDate(): string {
    return this.selectedDateISO;
  }

  public addEvent(event: CalendarEvent): void {
    this.events.set(event.id, event);
  }

  public removeEvent(eventId: string): void {
    this.events.delete(eventId);
  }

  public getEventsForDate(dateISO: string): CalendarEvent[] {
    const results: CalendarEvent[] = [];
    for (const evt of this.events.values()) {
      if (evt.dateISO === dateISO) {
        results.push(evt);
      }
    }
    return results;
  }

  public render(): string {
    const config = this.getConfig();
    const activeEvents = this.getEventsForDate(this.selectedDateISO);

    return [
      `<div class="calendar-widget view-${config.viewMode}">`,
      `  <div class="header">${this.selectedDateISO}</div>`,
      `  <div class="events-count">${activeEvents.length} event(s) scheduled</div>`,
      `</div>`,
    ].join('\n');
  }
}
