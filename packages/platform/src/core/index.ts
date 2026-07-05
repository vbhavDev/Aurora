import { IPlatformWindow, WindowOptions, IDisplay } from '@aurora/contracts';

export interface IPlatformAdapter {
  name: string;
  getDisplays(): IDisplay[];
  createWindow(options: WindowOptions): IPlatformWindow;
}
