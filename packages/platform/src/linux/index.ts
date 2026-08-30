import { IPlatformAdapter } from '../core';
import { IPlatformWindow, WindowOptions, IDisplay } from '@aurora/contracts';

// TODO: Implement native X11/Wayland window handles and desktop adapters
export class LinuxPlatformAdapter implements IPlatformAdapter {
  name = 'Linux';

  getDisplays(): IDisplay[] {
    return [];
  }

  createWindow(_options: WindowOptions): IPlatformWindow {
    return {
      create: () => null,
      close: () => {},
      resize: () => {},
      show: () => {},
      hide: () => {},
    };
  }
}
