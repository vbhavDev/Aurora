export interface DesktopWindowBinding {
  windowId: string;
  surfaceId: string;
  layerId: string;
  bounds: { x: number; y: number; width: number; height: number };
  alwaysOnBottom: boolean;
}

export class WindowManager {
  private bindings: Map<string, DesktopWindowBinding> = new Map();

  public bindWindowToSurface(
    windowId: string,
    surfaceId: string,
    layerId: string,
    bounds: { x: number; y: number; width: number; height: number },
    alwaysOnBottom = false
  ): DesktopWindowBinding {
    const binding: DesktopWindowBinding = {
      windowId,
      surfaceId,
      layerId,
      bounds,
      alwaysOnBottom,
    };
    this.bindings.set(windowId, binding);
    return binding;
  }

  public unbindWindow(windowId: string): boolean {
    return this.bindings.delete(windowId);
  }

  public getBinding(windowId: string): DesktopWindowBinding | undefined {
    return this.bindings.get(windowId);
  }

  public getAllBindings(): DesktopWindowBinding[] {
    return Array.from(this.bindings.values());
  }

  public updateWindowBounds(
    windowId: string,
    bounds: { x: number; y: number; width: number; height: number }
  ): boolean {
    const binding = this.bindings.get(windowId);
    if (!binding) return false;

    binding.bounds = { ...bounds };
    return true;
  }
}
