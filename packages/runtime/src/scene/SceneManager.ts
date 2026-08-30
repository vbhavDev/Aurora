import { IScene } from '@aurora/contracts';

export interface SceneSwitchResult {
  success: boolean;
  sceneId: string;
  durationMs: number;
}

export class SceneManager {
  private activeScene: IScene | null = null;
  private switchListeners: Array<
    (event: { from: string | null; to: string; durationMs: number }) => void
  > = [];

  public async switchScene(sceneId: string, availableScenes: IScene[]): Promise<SceneSwitchResult> {
    const startTime = performance.now();

    const targetScene = availableScenes.find((s) => s.id === sceneId);
    if (!targetScene) {
      return {
        success: false,
        sceneId,
        durationMs: performance.now() - startTime,
      };
    }

    const previousSceneId = this.activeScene ? this.activeScene.id : null;

    // Deactivate previous active scene flag
    if (this.activeScene) {
      this.activeScene.active = false;
    }

    // Activate target scene
    targetScene.active = true;
    this.activeScene = targetScene;

    const durationMs = performance.now() - startTime;

    // Notify switch listeners
    for (const listener of this.switchListeners) {
      listener({ from: previousSceneId, to: sceneId, durationMs });
    }

    return {
      success: true,
      sceneId,
      durationMs,
    };
  }

  public getActiveScene(): IScene | null {
    return this.activeScene;
  }

  public onSceneSwitched(
    listener: (event: { from: string | null; to: string; durationMs: number }) => void
  ): () => void {
    this.switchListeners.push(listener);
    return () => {
      this.switchListeners = this.switchListeners.filter((l) => l !== listener);
    };
  }
}
