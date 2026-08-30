import { describe, it, expect, beforeEach } from 'vitest';
import { WeatherComponent } from '../src/index';

describe('WeatherComponent', () => {
  let weather: WeatherComponent;

  beforeEach(() => {
    weather = new WeatherComponent(WeatherComponent.MANIFEST);
  });

  it('should render weather feed data and support unit conversions', () => {
    weather.updateWeatherData({ city: 'Tokyo', temperature: 28, condition: 'Clear' });
    const data = weather.getWeatherData();

    expect(data.city).toBe('Tokyo');
    expect(data.temperature).toBe(28);

    const htmlCelsius = weather.render();
    expect(htmlCelsius).toContain('Tokyo');
    expect(htmlCelsius).toContain('28°C');

    weather.updateConfig({ unit: 'fahrenheit' });
    const htmlFahrenheit = weather.render();
    expect(htmlFahrenheit).toContain('82°F');
  });
});
