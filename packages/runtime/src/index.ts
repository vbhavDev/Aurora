import { parseVersion } from '@aurora/shared';

export const packageVersion = '0.1.0';

export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/runtime',
    purpose:
      'Coordination runtime managing workspaces, active scenes, layering logic, components sandboxes, and theme state variables.',
    version: packageVersion,
    versionInfo: parsed,
  };
}

export * from './workspace/WorkspaceManager';
export * from './scene/SceneManager';
export * from './layer/LayerManager';
export * from './component/DesktopComponentManager';
export * from './theme/ThemeManager';
export * from './window/WindowManager';
export * from './AuroraRuntimeEngine';
