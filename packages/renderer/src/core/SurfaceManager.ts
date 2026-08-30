import { ISurface, RenderScene, DisplayViewport } from '@aurora/contracts';

export class DesktopSurface implements ISurface {
  public scene?: RenderScene;

  constructor(
    public readonly id: string,
    public readonly zIndex: number = 0,
    public isVisible: boolean = true,
    public opacity: number = 1.0,
    public backdropBlur: number = 0,
    public bounds: DisplayViewport = { x: 0, y: 0, width: 1920, height: 1080 }
  ) {}
}

/**
 * Manages surface composition layers, Z-ordering depth, and glassmorphic backdrop blur states.
 */
export class SurfaceManager {
  private _surfaces: Map<string, DesktopSurface> = new Map();

  public registerSurface(surface: DesktopSurface): void {
    this._surfaces.set(surface.id, surface);
  }

  public unregisterSurface(id: string): void {
    this._surfaces.delete(id);
  }

  public getSurface(id: string): DesktopSurface | undefined {
    return this._surfaces.get(id);
  }

  public getSurfacesCount(): number {
    return this._surfaces.size;
  }

  /**
   * Returns surfaces sorted strictly in ascending Z-depth order (lowest zIndex drawn first).
   */
  public getSortedVisibleSurfaces(): DesktopSurface[] {
    return Array.from(this._surfaces.values())
      .filter((s) => s.isVisible)
      .sort((a, b) => a.zIndex - b.zIndex);
  }

  public clear(): void {
    this._surfaces.clear();
  }
}
