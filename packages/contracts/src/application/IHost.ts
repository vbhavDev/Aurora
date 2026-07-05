import { IPlatformWindow, WindowOptions } from '../platform/IPlatformWindow';
export interface IHost {
  start(): Promise<void>;
  shutdown(): Promise<void>;
  createWindow(options: WindowOptions): IPlatformWindow;
}
