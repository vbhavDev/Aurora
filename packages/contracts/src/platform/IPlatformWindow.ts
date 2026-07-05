export interface WindowOptions {
  width: number;
  height: number;
  transparent: boolean;
}
export interface IPlatformWindow {
  create(options: WindowOptions): any;
  close(): void;
  resize(width: number, height: number): void;
  show(): void;
  hide(): void;
}
