export interface DisplayViewport {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface IRenderTarget {
  id: string;
  width: number;
  height: number;
  pixelRatio: number;
  canvas: any;
  context?: any;
}

export interface IFrameStats {
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  activeSurfaces: number;
  isIdle: boolean;
  frameCount: number;
}

export interface RenderStyle {
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  opacity?: number;
  blurOpacity?: number;
  backdropBlur?: number;
  boxShadow?: string;
}

export interface RenderNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex?: number;
  style?: RenderStyle;
  children?: RenderNode[];
}

export interface RenderScene {
  id: string;
  backgroundColor?: string;
  rootNodes: RenderNode[];
}

export interface ISurface {
  readonly id: string;
  readonly zIndex: number;
  readonly isVisible: boolean;
  readonly opacity: number;
  readonly backdropBlur: number;
  bounds: DisplayViewport;
  scene?: RenderScene;
}

export interface IRenderBackend {
  readonly isInitialized: boolean;
  init(target: IRenderTarget): void;
  render(scene: RenderScene): void;
  resize(width: number, height: number): void;
  getStats(): IFrameStats;
  destroy(): void;
}
