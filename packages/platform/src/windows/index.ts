import { IPlatformAdapter } from '../core';
import { IPlatformWindow, WindowOptions, IDisplay } from '@aurora/contracts';

// TODO: Implement native Win32 window handles and desktop adapters
export class WindowsPlatformAdapter implements IPlatformAdapter {
  name = 'Windows';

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
