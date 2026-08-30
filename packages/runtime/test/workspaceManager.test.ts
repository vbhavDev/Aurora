import { describe, it, expect, beforeEach } from 'vitest';
import { WorkspaceManager } from '../src/workspace/WorkspaceManager';
import { IWorkspaceManifest } from '@aurora/contracts';

describe('WorkspaceManager', () => {
  let workspaceManager: WorkspaceManager;
  let sampleManifest: IWorkspaceManifest;

  beforeEach(() => {
    workspaceManager = new WorkspaceManager();
    sampleManifest = {
      id: 'ws_sample',
      name: 'Sample Productivity Workspace',
      version: '1.0.0',
      defaultSceneId: 'scene_main',
      activeSceneId: 'scene_main',
      theme: {
        id: 'theme_dark',
        name: 'Dark Glass',
        mode: 'dark',
        tokens: {
          colors: { background: '#111' },
          typography: { fontFamily: 'Inter', fontSizeBase: 14 },
          glassmorphism: {
            backdropBlur: 20,
            surfaceOpacity: 0.8,
            borderColor: 'rgba(255,255,255,0.1)',
          },
          spacing: { md: 16 },
        },
      },
      scenes: [
        {
          id: 'scene_main',
          name: 'Main Desktop',
          layerIds: ['layer_background', 'layer_workspace'],
          components: [
            {
              id: 'comp_clock',
              packageId: 'org.aurora.clock',
              name: 'Clock Widget',
              layerId: 'layer_workspace',
              bounds: { x: 50, y: 50, width: 300, height: 150 },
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

  it('should load a valid workspace manifest', async () => {
    const loaded = await workspaceManager.loadWorkspace(sampleManifest);
    expect(loaded.id).toBe('ws_sample');
    expect(workspaceManager.getActiveWorkspace()).toBeDefined();
  });

  it('should throw error when loading invalid manifest without scenes', async () => {
    const invalid = { ...sampleManifest, scenes: [] };
    await expect(workspaceManager.loadWorkspace(invalid)).rejects.toThrow();
  });

  it('should serialize active workspace to valid JSON', async () => {
    await workspaceManager.loadWorkspace(sampleManifest);
    const jsonStr = workspaceManager.serializeWorkspace();
    const parsed = JSON.parse(jsonStr);
    expect(parsed.id).toBe('ws_sample');
  });

  it('should update component bounds', async () => {
    await workspaceManager.loadWorkspace(sampleManifest);
    const updated = workspaceManager.updateComponentBounds('comp_clock', {
      x: 100,
      y: 100,
      width: 400,
      height: 200,
    });
    expect(updated).toBe(true);

    const ws = workspaceManager.getActiveWorkspace();
    expect(ws?.scenes[0].components[0].bounds.x).toBe(100);
  });
});
