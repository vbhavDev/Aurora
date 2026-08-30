import { describe, it, expect, beforeEach } from 'vitest';
import { CalendarComponent } from '../src/index';

describe('CalendarComponent', () => {
  let calendar: CalendarComponent;

  beforeEach(() => {
    calendar = new CalendarComponent(CalendarComponent.MANIFEST);
  });

  it('should store localized schedule events and filter by date', () => {
    calendar.setSelectedDate('2026-09-01');
    calendar.addEvent({
      id: 'evt_1',
      title: 'Team Sync',
      dateISO: '2026-09-01',
      time: '10:00',
    });

    const events = calendar.getEventsForDate('2026-09-01');
    expect(events.length).toBe(1);
    expect(events[0].title).toBe('Team Sync');

    const html = calendar.render();
    expect(html).toContain('2026-09-01');
    expect(html).toContain('1 event(s) scheduled');
  });
});
