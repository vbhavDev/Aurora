import { IPlatformAdapter } from '../core';
import { IPlatformWindow, WindowOptions, IDisplay } from '@aurora/contracts';

// TODO: Implement native Cocoa window handles and desktop adapters
export class MacOSPlatformAdapter implements IPlatformAdapter {
  name = 'macOS';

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
