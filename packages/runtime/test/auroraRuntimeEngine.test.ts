import { describe, it, expect, beforeEach } from 'vitest';
import { AuroraRuntimeEngine } from '../src/AuroraRuntimeEngine';
import { IWorkspaceManifest } from '@aurora/contracts';

describe('AuroraRuntimeEngine Integration', () => {
  let runtime: AuroraRuntimeEngine;
  let manifest: IWorkspaceManifest;

  beforeEach(() => {
    runtime = new AuroraRuntimeEngine();
    manifest = {
      id: 'ws_demo',
      name: 'Demo Desktop Workspace',
      version: '1.0.0',
      defaultSceneId: 'scene_default',
      activeSceneId: 'scene_default',
      theme: {
        id: 'theme_default',
        name: 'Default Theme',
        mode: 'dark',
        tokens: {
          colors: { primary: '#fff' },
          typography: { fontFamily: 'sans-serif', fontSizeBase: 14 },
          glassmorphism: {
            backdropBlur: 10,
            surfaceOpacity: 0.5,
            borderColor: '#fff',
          },
          spacing: { md: 16 },
        },
      },
      scenes: [
        {
          id: 'scene_default',
          name: 'Default Workspace Scene',
          layerIds: ['layer_workspace'],
          components: [
            {
              id: 'widget_weather',
              packageId: 'org.aurora.weather',
              name: 'Weather Widget',
              layerId: 'layer_workspace',
              bounds: { x: 10, y: 10, width: 200, height: 200 },
              config: {},
              status: 'unmounted',
              restartCount: 0,
            },
          ],
          active: true,
        },
      ],
    };
  });

  it('should initialize and load workspace manifest', async () => {
    await runtime.loadWorkspace(manifest);
    expect(runtime.getActiveWorkspace()?.id).toBe('ws_demo');
    expect(runtime.getActiveScene()?.id).toBe('scene_default');
  });

  it('should manage components and themes seamlessly', async () => {
    await runtime.loadWorkspace(manifest);

    const compManager = runtime.getComponentManager();
    expect(compManager.getRunningComponents().length).toBe(1);

    const themeManager = runtime.getThemeManager();
    expect(themeManager.getActiveTheme()?.id).toBe('theme_default');
  });

  it('should shut down cleanly', async () => {
    await runtime.loadWorkspace(manifest);
    await runtime.shutdown();
    expect(runtime.getActiveWorkspace()).toBeNull();
  });
});
