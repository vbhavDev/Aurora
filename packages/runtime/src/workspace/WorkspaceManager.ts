import { IWorkspaceManifest } from '@aurora/contracts';

export class WorkspaceManager {
  private activeWorkspace: IWorkspaceManifest | null = null;

  public async loadWorkspace(manifest: IWorkspaceManifest): Promise<IWorkspaceManifest> {
    if (!manifest || !manifest.id || !manifest.scenes) {
      throw new Error('Invalid workspace manifest structure.');
    }

    if (manifest.scenes.length === 0) {
      throw new Error(`Workspace '${manifest.name}' contains no declared scenes.`);
    }

    const defaultScene = manifest.scenes.find((s) => s.id === manifest.defaultSceneId);
    if (!defaultScene) {
      throw new Error(
        `Default scene ID '${manifest.defaultSceneId}' not found in workspace scenes.`
      );
    }

    // Set active scene to default scene if not explicitly set
    this.activeWorkspace = {
      ...manifest,
      activeSceneId: manifest.activeSceneId || manifest.defaultSceneId,
    };

    return this.activeWorkspace;
  }

  public getActiveWorkspace(): IWorkspaceManifest | null {
    return this.activeWorkspace;
  }

  public serializeWorkspace(): string {
    if (!this.activeWorkspace) {
      throw new Error('No active workspace loaded to serialize.');
    }
    return JSON.stringify(this.activeWorkspace, null, 2);
  }

  public updateComponentBounds(
    componentId: string,
    bounds: { x: number; y: number; width: number; height: number }
  ): boolean {
    if (!this.activeWorkspace) return false;

    for (const scene of this.activeWorkspace.scenes) {
      const comp = scene.components.find((c) => c.id === componentId);
      if (comp) {
        comp.bounds = { ...bounds };
        return true;
      }
    }
    return false;
  }

  public unloadWorkspace(): void {
    this.activeWorkspace = null;
  }
}
