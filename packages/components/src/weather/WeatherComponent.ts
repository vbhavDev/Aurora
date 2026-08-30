import { BaseComponent, IComponentManifest } from '@aurora/sdk';

export interface WeatherConfig {
  location: string;
  unit: 'celsius' | 'fahrenheit';
  updateIntervalMs: number;
}

export interface WeatherData {
  city: string;
  temperature: number;
  condition: string;
  high: number;
  low: number;
  humidity: number;
  windSpeedKmH: number;
  updatedAt: number;
}

export class WeatherComponent extends BaseComponent<WeatherConfig> {
  public static readonly MANIFEST: IComponentManifest = {
    id: 'aurora.component.weather',
    name: 'Weather Feed Widget',
    version: '1.0.0',
    description: 'Feed-driven weather forecast display widget.',
    author: 'Aurora Team',
    entry: 'src/index.ts',
    dimensions: {
      minWidth: 200,
      minHeight: 120,
      defaultWidth: 280,
      defaultHeight: 160,
    },
    category: 'information',
    permissions: ['network:fetch'],
  };

  private currentData: WeatherData = {
    city: 'New York',
    temperature: 22,
    condition: 'Sunny',
    high: 25,
    low: 18,
    humidity: 55,
    windSpeedKmH: 12,
    updatedAt: Date.now(),
  };

  protected getDefaultConfig(): WeatherConfig {
    return {
      location: 'New York',
      unit: 'celsius',
      updateIntervalMs: 60000,
    };
  }

  public updateWeatherData(data: Partial<WeatherData>): void {
    this.currentData = {
      ...this.currentData,
      ...data,
      updatedAt: Date.now(),
    };
  }

  public getWeatherData(): WeatherData {
    return { ...this.currentData };
  }

  public render(): string {
    const config = this.getConfig();
    const data = this.currentData;
    const isF = config.unit === 'fahrenheit';

    const formatTemp = (celsius: number) => {
      if (isF) {
        return `${Math.round((celsius * 9) / 5 + 32)}°F`;
      }
      return `${Math.round(celsius)}°C`;
    };

    return [
      `<div class="weather-widget">`,
      `  <div class="location">${data.city}</div>`,
      `  <div class="temp">${formatTemp(data.temperature)}</div>`,
      `  <div class="condition">${data.condition}</div>`,
      `  <div class="details">H: ${formatTemp(data.high)} | L: ${formatTemp(data.low)} | Humidity: ${data.humidity}%</div>`,
      `</div>`,
    ].join('\n');
  }
}
