export interface ComponentBounds {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
}

export interface DebugHUDMetrics {
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  layerCount: number;
  componentCount: number;
  memoryUsageMB?: number;
  timestamp: number;
}

export type HUDPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export class DebugOverlay {
  private isVisible: boolean = false;
  private position: HUDPosition = 'top-right';
  private currentMetrics: DebugHUDMetrics = {
    fps: 60,
    frameTimeMs: 16.6,
    drawCalls: 0,
    layerCount: 0,
    componentCount: 0,
    timestamp: Date.now(),
  };
  private componentBounds: Map<string, ComponentBounds> = new Map();

  constructor(initialVisible: boolean = false) {
    this.isVisible = initialVisible;
  }

  public show(): void {
    this.isVisible = true;
  }

  public hide(): void {
    this.isVisible = false;
  }

  public toggle(): boolean {
    this.isVisible = !this.isVisible;
    return this.isVisible;
  }

  public isHUDVisible(): boolean {
    return this.isVisible;
  }

  public setPosition(pos: HUDPosition): void {
    this.position = pos;
  }

  public getPosition(): HUDPosition {
    return this.position;
  }

  public updateMetrics(metrics: Partial<DebugHUDMetrics>): void {
    this.currentMetrics = {
      ...this.currentMetrics,
      ...metrics,
      timestamp: Date.now(),
    };
  }

  public getMetrics(): DebugHUDMetrics {
    return { ...this.currentMetrics };
  }

  public registerComponentBounds(bounds: ComponentBounds): void {
    this.componentBounds.set(bounds.id, bounds);
    this.updateMetrics({ componentCount: this.componentBounds.size });
  }

  public removeComponentBounds(id: string): void {
    this.componentBounds.delete(id);
    this.updateMetrics({ componentCount: this.componentBounds.size });
  }

  public getComponentBounds(id: string): ComponentBounds | undefined {
    return this.componentBounds.get(id);
  }

  public getAllComponentBounds(): ComponentBounds[] {
    return Array.from(this.componentBounds.values());
  }

  public clearBounds(): void {
    this.componentBounds.clear();
    this.updateMetrics({ componentCount: 0 });
  }

  public renderHUD(): string {
    if (!this.isVisible) return '';

    const m = this.currentMetrics;
    const lines = [
      `[AURORA DEBUG HUD - ${this.position.toUpperCase()}]`,
      `FPS: ${m.fps} (${m.frameTimeMs} ms)`,
      `Draw Calls: ${m.drawCalls}`,
      `Layers: ${m.layerCount} | Components: ${m.componentCount}`,
    ];

    if (m.memoryUsageMB !== undefined) {
      lines.push(`Memory: ${m.memoryUsageMB} MB`);
    }

    return lines.join('\n');
  }
}
