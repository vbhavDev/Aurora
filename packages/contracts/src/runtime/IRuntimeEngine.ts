import { IWorkspaceManifest, IScene, ITheme } from './IRuntimeContracts';

export interface IRuntimeEngine {
  initialize(): Promise<void>;
  loadWorkspace(manifest: IWorkspaceManifest): Promise<void>;
  getActiveWorkspace(): IWorkspaceManifest | null;
  switchScene(sceneId: string): Promise<boolean>;
  getActiveScene(): IScene | null;
  setTheme(theme: ITheme): void;
  getActiveTheme(): ITheme | null;
  shutdown(): Promise<void>;
}
