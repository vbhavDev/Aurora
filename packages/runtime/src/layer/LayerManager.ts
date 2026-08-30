import { ILayer, LayerPlane } from '@aurora/contracts';

export class LayerManager {
  private layers: Map<string, ILayer> = new Map();

  constructor() {
    this.registerDefaultLayers();
  }

  private registerDefaultLayers(): void {
    const defaults: ILayer[] = [
      {
        id: 'layer_background',
        name: 'Background Layer',
        plane: 'background',
        zIndex: 0,
        opacity: 1.0,
        visible: true,
      },
      {
        id: 'layer_workspace',
        name: 'Workspace Layer',
        plane: 'workspace',
        zIndex: 100,
        opacity: 1.0,
        visible: true,
      },
      {
        id: 'layer_hud',
        name: 'HUD & Alert Layer',
        plane: 'hud',
        zIndex: 1000,
        opacity: 1.0,
        visible: true,
      },
    ];

    for (const layer of defaults) {
      this.layers.set(layer.id, layer);
    }
  }

  public getLayers(): ILayer[] {
    return Array.from(this.layers.values()).sort((a, b) => a.zIndex - b.zIndex);
  }

  public getLayer(layerId: string): ILayer | undefined {
    return this.layers.get(layerId);
  }

  public addLayer(layer: ILayer): void {
    this.layers.set(layer.id, { ...layer });
  }

  public setLayerVisibility(layerId: string, visible: boolean): boolean {
    const layer = this.layers.get(layerId);
    if (!layer) return false;
    layer.visible = visible;
    return true;
  }

  public setLayerOpacity(layerId: string, opacity: number): boolean {
    const layer = this.layers.get(layerId);
    if (!layer) return false;
    layer.opacity = Math.max(0, Math.min(1, opacity));
    return true;
  }

  public getLayersForPlane(plane: LayerPlane): ILayer[] {
    return this.getLayers().filter((l) => l.plane === plane);
  }
}
