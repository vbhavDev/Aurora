import { IRenderBackend, IRenderTarget, RenderScene, IFrameStats } from '@aurora/contracts';
import { RenderLoop } from './core/RenderLoop';
import { SurfaceManager, DesktopSurface } from './core/SurfaceManager';
import { CompositionEngine } from './core/CompositionEngine';

export class DesktopRenderer implements IRenderBackend {
  private _target: IRenderTarget | null = null;
  private _isInitialized = false;

  private _renderLoop: RenderLoop;
  private _surfaceManager: SurfaceManager;
  private _compositionEngine: CompositionEngine;

  constructor() {
    this._renderLoop = new RenderLoop({ enableLazyTicking: true });
    this._surfaceManager = new SurfaceManager();
    this._compositionEngine = new CompositionEngine();

    this._renderLoop.setCallback(() => {
      this.onRenderFrame();
    });
  }

  public get isInitialized(): boolean {
    return this._isInitialized;
  }

  public get surfaceManager(): SurfaceManager {
    return this._surfaceManager;
  }

  public get renderLoop(): RenderLoop {
    return this._renderLoop;
  }

  public init(target: IRenderTarget): void {
    if (!target) {
      throw new Error('Invalid render target provided');
    }
    this._target = target;
    this._isInitialized = true;
    this._compositionEngine.updateViewport(target.width, target.height, target.pixelRatio || 1.0);
    this._renderLoop.start();
  }

  public render(scene: RenderScene): void {
    if (!this._isInitialized || !this._target) {
      throw new Error('Renderer not initialized');
    }

    // Default primary desktop surface
    let mainSurface = this._surfaceManager.getSurface('primary_desktop');
    if (!mainSurface) {
      mainSurface = new DesktopSurface('primary_desktop', 0, true, 1.0, 0, {
        x: 0,
        y: 0,
        width: this._target.width,
        height: this._target.height,
      });
      this._surfaceManager.registerSurface(mainSurface);
    }

    mainSurface.scene = scene;
    this._renderLoop.markDirty();
  }

  public resize(width: number, height: number): void {
    if (this._target) {
      this._target.width = width;
      this._target.height = height;
      this._compositionEngine.updateViewport(width, height, this._target.pixelRatio || 1.0);
      this._renderLoop.markDirty();
    }
  }

  public getStats(): IFrameStats {
    return this._renderLoop.getStats(this._surfaceManager.getSurfacesCount());
  }

  public destroy(): void {
    this._renderLoop.stop();
    this._surfaceManager.clear();
    this._target = null;
    this._isInitialized = false;
  }

  private onRenderFrame(): void {
    if (!this._target || !this._isInitialized) {
      return;
    }

    let totalDrawCalls = 0;
    const sortedSurfaces = this._surfaceManager.getSortedVisibleSurfaces();

    for (const surface of sortedSurfaces) {
      if (surface.scene) {
        totalDrawCalls += this._compositionEngine.renderScene(this._target, surface.scene);
      }
    }

    this._renderLoop.recordDrawCalls(totalDrawCalls);
  }
}
