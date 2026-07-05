export interface IRenderTarget {
  width: number;
  height: number;
  canvas: any;
}
export interface IRenderBackend {
  init(target: IRenderTarget): void;
  render(sceneData: any): void;
  resize(width: number, height: number): void;
  destroy(): void;
}
