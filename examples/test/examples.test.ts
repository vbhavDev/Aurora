import { describe, it, expect } from 'vitest';
import { StockTickerComponent } from '../stock-ticker/src/index';
import { PomodoroTimerComponent } from '../pomodoro-timer/src/index';

describe('Aurora Example Components Suite', () => {
  it('should render StockTickerComponent and handle quote updates', () => {
    const manifest = {
      id: 'com.aurora.examples.stock-ticker',
      name: 'Stock Ticker',
      version: '1.0.0',
      entry: 'src/index.ts',
      permissions: [],
      dimensions: { minWidth: 200, minHeight: 100, defaultWidth: 320, defaultHeight: 140 },
    };

    const ticker = new StockTickerComponent(manifest, { symbol: 'AAPL' });
    expect(ticker.getQuote().symbol).toBe('AAPL');

    ticker.updateQuote(180.5, 5.5);
    expect(ticker.getQuote().price).toBe(180.5);
    expect(ticker.render()).toContain('AAPL');
    expect(ticker.render()).toContain('$180.50');
  });

  it('should manage PomodoroTimerComponent states and ticking', () => {
    const manifest = {
      id: 'com.aurora.examples.pomodoro-timer',
      name: 'Pomodoro Timer',
      version: '1.0.0',
      entry: 'src/index.ts',
      permissions: [],
      dimensions: { minWidth: 220, minHeight: 140, defaultWidth: 280, defaultHeight: 180 },
    };

    const timer = new PomodoroTimerComponent(manifest, { workMinutes: 25, breakMinutes: 5 });
    expect(timer.getFormattedTime()).toBe('25:00');

    timer.start();
    timer.tick();
    expect(timer.getFormattedTime()).toBe('24:59');

    timer.pause();
    timer.tick();
    expect(timer.getFormattedTime()).toBe('24:59');

    timer.reset();
    expect(timer.getFormattedTime()).toBe('25:00');
  });
});
