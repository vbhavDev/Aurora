import { parseVersion } from '@aurora/shared';

export const packageVersion = '0.1.0';

export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/renderer',
    purpose:
      'GPU-accelerated desktop drawing canvas pipeline abstractions. Backend-independent, with zero direct graphics API bindings.',
    version: packageVersion,
    versionInfo: parsed,
  };
}

export * from './core/CoordinateMapper';
export * from './core/RenderLoop';
export * from './core/SurfaceManager';
export * from './core/CompositionEngine';
export * from './DesktopRenderer';
