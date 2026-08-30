import { describe, it, expect, beforeEach } from 'vitest';
import { SceneManager } from '../src/scene/SceneManager';
import { IScene } from '@aurora/contracts';

describe('SceneManager', () => {
  let sceneManager: SceneManager;
  let scenes: IScene[];

  beforeEach(() => {
    sceneManager = new SceneManager();
    scenes = [
      {
        id: 'scene_dashboard',
        name: 'Dashboard',
        layerIds: ['layer_workspace'],
        components: [],
        active: false,
      },
      {
        id: 'scene_media',
        name: 'Media Center',
        layerIds: ['layer_workspace', 'layer_hud'],
        components: [],
        active: false,
      },
    ];
  });

  it('should switch active scene within performance budget (< 250ms)', async () => {
    const res = await sceneManager.switchScene('scene_media', scenes);
    expect(res.success).toBe(true);
    expect(res.durationMs).toBeLessThan(250);
    expect(sceneManager.getActiveScene()?.id).toBe('scene_media');
  });

  it('should notify scene switch listeners', async () => {
    let fired = false;
    sceneManager.onSceneSwitched((evt) => {
      fired = true;
      expect(evt.to).toBe('scene_dashboard');
    });

    await sceneManager.switchScene('scene_dashboard', scenes);
    expect(fired).toBe(true);
  });

  it('should return false when switching to unknown scene ID', async () => {
    const res = await sceneManager.switchScene('non_existent', scenes);
    expect(res.success).toBe(false);
  });
});
