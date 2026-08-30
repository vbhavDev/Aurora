// @aurora/platform package entrypoint
import { parseVersion } from '@aurora/shared';

export const packageVersion = '0.1.0';

export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/platform',
    purpose:
      'OS adaptation layer exposing core native API abstractions split into windows, linux, macos adapters.',
    version: packageVersion,
    versionInfo: parsed,
  };
}

export * from './core';
export * from './windows';
export * from './linux';
export * from './macos';
export * from './mock/MockPlatformAdapter';
