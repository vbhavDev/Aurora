import { describe, it, expect, beforeEach } from 'vitest';
import { ThemeManager } from '../src/theme/ThemeManager';

describe('ThemeManager', () => {
  let themeManager: ThemeManager;

  beforeEach(() => {
    themeManager = new ThemeManager();
  });

  it('should initialize with default dark glass theme', () => {
    const active = themeManager.getActiveTheme();
    expect(active.id).toBe('aurora_dark_default');
    expect(active.mode).toBe('dark');
  });

  it('should generate CSS variables for theme design tokens', () => {
    const vars = themeManager.generateCssVariables();
    expect(vars['--aurora-color-primary']).toBe('hsl(250, 85%, 65%)');
    expect(vars['--aurora-glass-blur']).toBe('20px');
    expect(vars['--aurora-font-family']).toContain('Inter');
  });

  it('should trigger listeners on live theme hot-swapping', () => {
    let notified = false;
    themeManager.onThemeChanged(() => {
      notified = true;
    });

    const lightTheme = themeManager.createDefaultDarkTheme();
    lightTheme.mode = 'light';
    themeManager.setTheme(lightTheme);

    expect(notified).toBe(true);
    expect(themeManager.getActiveTheme().mode).toBe('light');
  });
});
