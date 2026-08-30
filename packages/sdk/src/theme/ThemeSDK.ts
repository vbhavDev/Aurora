import { IThemeTokens } from '@aurora/contracts';

export interface IThemeManifest {
  id: string;
  name: string;
  version: string;
  mode: 'dark' | 'light';
  author?: string;
  tokens: IThemeTokens;
}

export class ThemeTokenBuilder {
  private theme: IThemeManifest;

  constructor(id: string, name: string, mode: 'dark' | 'light' = 'dark') {
    this.theme = {
      id,
      name,
      version: '1.0.0',
      mode,
      tokens: {
        colors: {},
        typography: { fontFamily: 'sans-serif', fontSizeBase: 14 },
        glassmorphism: {
          backdropBlur: 16,
          surfaceOpacity: 0.8,
          borderColor: 'rgba(255, 255, 255, 0.1)',
        },
        spacing: { sm: 8, md: 16, lg: 24 },
      },
    };
  }

  public setColors(colors: Record<string, string>): this {
    this.theme.tokens.colors = { ...colors };
    return this;
  }

  public setTypography(fontFamily: string, fontSizeBase: number): this {
    this.theme.tokens.typography = { fontFamily, fontSizeBase };
    return this;
  }

  public setGlassmorphism(backdropBlur: number, surfaceOpacity: number, borderColor: string): this {
    this.theme.tokens.glassmorphism = {
      backdropBlur,
      surfaceOpacity,
      borderColor,
    };
    return this;
  }

  public build(): IThemeManifest {
    return { ...this.theme };
  }
}
