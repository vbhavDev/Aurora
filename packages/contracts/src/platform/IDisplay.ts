export interface DisplayBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface IDisplay {
  id: string;
  name?: string;
  bounds: DisplayBounds;
  workArea: DisplayBounds;
  scaleFactor: number;
  isPrimary: boolean;
  refreshRate?: number;
  rotation?: number;
}
