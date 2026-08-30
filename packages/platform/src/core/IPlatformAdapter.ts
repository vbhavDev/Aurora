import { IDisplay, IPlatformWindow, WindowOptions, INativeEvent } from '@aurora/contracts';

export interface SystemMetrics {
  cpuUsage: number; // Percentage (0-100)
  freeMemoryMB: number;
  totalMemoryMB: number;
}

export interface IPlatformAdapter {
  readonly name: string;
  initialize(): Promise<void>;
  shutdown(): Promise<void>;
  getDisplays(): IDisplay[];
  getPrimaryDisplay(): IDisplay;
  createWindow(options: WindowOptions): IPlatformWindow;
  getSystemMetrics(): SystemMetrics;
  onNativeEvent(listener: (event: INativeEvent) => void): () => void;
}
