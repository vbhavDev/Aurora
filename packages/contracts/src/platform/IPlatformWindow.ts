export interface WindowOptions {
  id?: string;
  title?: string;
  x?: number;
  y?: number;
  width: number;
  height: number;
  transparent?: boolean;
  frame?: boolean;
  desktopLevel?: boolean;
  alwaysOnTop?: boolean;
  resizable?: boolean;
  focusable?: boolean;
}

export type WindowEvent = 'resize' | 'move' | 'focus' | 'blur' | 'close';

export interface IPlatformWindow {
  readonly id: string;
  readonly title: string;
  readonly isVisible: boolean;
  readonly isFocused: boolean;
  getBounds(): { x: number; y: number; width: number; height: number };
  setBounds(bounds: Partial<{ x: number; y: number; width: number; height: number }>): void;
  show(): void;
  hide(): void;
  focus(): void;
  blur(): void;
  resize(width: number, height: number): void;
  move(x: number, y: number): void;
  setAlwaysOnBottom(alwaysOnBottom: boolean): void;
  setAlwaysOnTop(alwaysOnTop: boolean): void;
  close(): void;
  destroy(): void;
  on(event: WindowEvent, listener: (...args: any[]) => void): () => void;
}
