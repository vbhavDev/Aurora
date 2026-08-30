import { IRuntimeEngine, IWorkspaceManifest, IScene, ITheme, IEventBus } from '@aurora/contracts';
import { WorkspaceManager } from './workspace/WorkspaceManager';
import { SceneManager } from './scene/SceneManager';
import { LayerManager } from './layer/LayerManager';
import { DesktopComponentManager } from './component/DesktopComponentManager';
import { ThemeManager } from './theme/ThemeManager';
import { WindowManager } from './window/WindowManager';

export interface RuntimeEngineOptions {
  eventBus?: IEventBus;
}

export class AuroraRuntimeEngine implements IRuntimeEngine {
  private workspaceManager: WorkspaceManager;
  private sceneManager: SceneManager;
  private layerManager: LayerManager;
  private componentManager: DesktopComponentManager;
  private themeManager: ThemeManager;
  private windowManager: WindowManager;
  private eventBus?: IEventBus;
  private initialized = false;

  constructor(options?: RuntimeEngineOptions) {
    this.workspaceManager = new WorkspaceManager();
    this.sceneManager = new SceneManager();
    this.layerManager = new LayerManager();
    this.componentManager = new DesktopComponentManager();
    this.themeManager = new ThemeManager();
    this.windowManager = new WindowManager();
    this.eventBus = options?.eventBus;
  }

  public async initialize(): Promise<void> {
    if (this.initialized) return;

    // Listen for theme changes to dispatch to event bus
    this.themeManager.onThemeChanged((theme) => {
      if (this.eventBus) {
        this.eventBus.publish('runtime:theme_changed', { theme });
      }
    });

    // Listen for scene switches
    this.sceneManager.onSceneSwitched((evt) => {
      if (this.eventBus) {
        this.eventBus.publish('runtime:scene_switched', evt);
      }
    });

    this.initialized = true;
  }

  public async loadWorkspace(manifest: IWorkspaceManifest): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }

    const loaded = await this.workspaceManager.loadWorkspace(manifest);

    // Apply workspace theme if specified
    if (loaded.theme) {
      this.themeManager.setTheme(loaded.theme);
    }

    // Switch to initial active scene
    const initialSceneId = loaded.activeSceneId || loaded.defaultSceneId;
    await this.switchScene(initialSceneId);
  }

  public getActiveWorkspace(): IWorkspaceManifest | null {
    return this.workspaceManager.getActiveWorkspace();
  }

  public async switchScene(sceneId: string): Promise<boolean> {
    const workspace = this.workspaceManager.getActiveWorkspace();
    if (!workspace) return false;

    const res = await this.sceneManager.switchScene(sceneId, workspace.scenes);
    if (res.success) {
      workspace.activeSceneId = sceneId;

      // Register and mount components in newly activated scene
      const activeScene = this.sceneManager.getActiveScene();
      if (activeScene) {
        this.componentManager.registerComponents(activeScene.components);
        await this.componentManager.mountAll();
      }
    }

    return res.success;
  }

  public getActiveScene(): IScene | null {
    return this.sceneManager.getActiveScene();
  }

  public setTheme(theme: ITheme): void {
    this.themeManager.setTheme(theme);
  }

  public getActiveTheme(): ITheme | null {
    return this.themeManager.getActiveTheme();
  }

  public getWorkspaceManager(): WorkspaceManager {
    return this.workspaceManager;
  }

  public getSceneManager(): SceneManager {
    return this.sceneManager;
  }

  public getLayerManager(): LayerManager {
    return this.layerManager;
  }

  public getComponentManager(): DesktopComponentManager {
    return this.componentManager;
  }

  public getThemeManager(): ThemeManager {
    return this.themeManager;
  }

  public getWindowManager(): WindowManager {
    return this.windowManager;
  }

  public async shutdown(): Promise<void> {
    this.workspaceManager.unloadWorkspace();
    this.initialized = false;
  }
}
