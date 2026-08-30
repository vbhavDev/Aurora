import { ITheme } from '@aurora/contracts';

export class ThemeManager {
  private activeTheme: ITheme;
  private themeChangeListeners: Array<(theme: ITheme) => void> = [];

  constructor(defaultTheme?: ITheme) {
    this.activeTheme = defaultTheme || this.createDefaultDarkTheme();
  }

  public createDefaultDarkTheme(): ITheme {
    return {
      id: 'aurora_dark_default',
      name: 'Aurora Glass Dark',
      mode: 'dark',
      tokens: {
        colors: {
          primary: 'hsl(250, 85%, 65%)',
          background: 'hsl(220, 25%, 8%)',
          surface: 'hsla(220, 20%, 12%, 0.75)',
          text: 'hsl(0, 0%, 98%)',
          accent: 'hsl(180, 100%, 50%)',
        },
        typography: {
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSizeBase: 14,
        },
        glassmorphism: {
          backdropBlur: 20,
          surfaceOpacity: 0.75,
          borderColor: 'rgba(255, 255, 255, 0.12)',
        },
        spacing: {
          xs: 4,
          sm: 8,
          md: 16,
          lg: 24,
          xl: 32,
        },
      },
    };
  }

  public setTheme(theme: ITheme): void {
    if (!theme || !theme.tokens) {
      throw new Error('Invalid theme object.');
    }
    this.activeTheme = theme;
    for (const listener of this.themeChangeListeners) {
      listener(this.activeTheme);
    }
  }

  public getActiveTheme(): ITheme {
    return this.activeTheme;
  }

  public generateCssVariables(theme?: ITheme): Record<string, string> {
    const targetTheme = theme || this.activeTheme;
    const vars: Record<string, string> = {};

    // Map color tokens
    if (targetTheme.tokens.colors) {
      for (const [key, val] of Object.entries(targetTheme.tokens.colors)) {
        vars[`--aurora-color-${key}`] = val;
      }
    }

    // Map typography
    if (targetTheme.tokens.typography) {
      vars['--aurora-font-family'] = targetTheme.tokens.typography.fontFamily;
      vars['--aurora-font-size-base'] = `${targetTheme.tokens.typography.fontSizeBase}px`;
    }

    // Map glassmorphic properties
    const glass = targetTheme.tokens.glassmorphism;
    if (glass) {
      vars['--aurora-glass-blur'] = `${glass.backdropBlur}px`;
      vars['--aurora-glass-opacity'] = `${glass.surfaceOpacity}`;
      vars['--aurora-glass-border'] = glass.borderColor;
    }

    // Map spacing
    for (const [key, val] of Object.entries(targetTheme.tokens.spacing)) {
      vars[`--aurora-spacing-${key}`] = `${val}px`;
    }

    return vars;
  }

  public onThemeChanged(listener: (theme: ITheme) => void): () => void {
    this.themeChangeListeners.push(listener);
    return () => {
      this.themeChangeListeners = this.themeChangeListeners.filter((l) => l !== listener);
    };
  }
}
