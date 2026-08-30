import { parseVersion } from '@aurora/shared';

export const packageVersion = '0.1.0';

/**
 * Returns package metadata descriptor.
 */
export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/devtools',
    purpose: 'Diagnostic systems telemetry panels, overlay widgets, and profiling interfaces.',
    version: packageVersion,
    versionInfo: parsed,
  };
}

export * from './hotreload/HotReloadEngine';
export * from './bridge/DevToolsBridge';
export * from './overlay/DebugOverlay';
export * from './profiling/PerformanceProfiler';
export * from './logging/LogConsole';
