import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ClockComponent } from '../src/index';

describe('ClockComponent', () => {
  let clock: ClockComponent;

  beforeEach(() => {
    clock = new ClockComponent(ClockComponent.MANIFEST);
  });

  afterEach(async () => {
    await clock.unmount();
  });

  it('should tick and return formatted time string for digital mode', async () => {
    await clock.mount();
    const state = clock.tick();

    expect(state.formattedTime).toBeDefined();
    expect(state.formattedTime.length).toBeGreaterThan(0);
    expect(clock.render()).toContain('class="clock-digital"');
  });

  it('should support analog render mode and 12-hour period toggling', async () => {
    await clock.mount();
    clock.updateConfig({ mode: 'analog', use24Hour: false });

    const state = clock.tick();
    expect(state.period).toBeDefined();
    expect(clock.render()).toContain('class="clock-analog"');
  });
});
