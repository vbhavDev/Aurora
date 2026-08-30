import { parseVersion } from '@aurora/shared';

export const packageVersion = '0.1.0';

/**
 * Returns package metadata descriptor.
 */
export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/components',
    purpose:
      'Standard desktop components suite (Clock, Weather, System Monitor, Media Controls, Launcher, Calendar).',
    version: packageVersion,
    versionInfo: parsed,
  };
}

export * from './clock/ClockComponent';
export * from './weather/WeatherComponent';
export * from './sysmon/SystemMonitorComponent';
export * from './media/MediaControlsComponent';
export * from './launcher/LauncherComponent';
export * from './calendar/CalendarComponent';
export * from './registry/ComponentSuiteRegistry';
