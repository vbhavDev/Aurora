import { IPlatformAdapter } from './IPlatformAdapter';
import { LinuxPlatformAdapter } from '../linux';
import { WindowsPlatformAdapter } from '../windows';
import { MacOSPlatformAdapter } from '../macos';
import { MockPlatformAdapter } from '../mock/MockPlatformAdapter';

export type SupportedTargetOS = 'win32' | 'linux' | 'darwin' | 'mock';

export class PlatformFactory {
  /**
   * Instantiates the appropriate OS platform adapter for the current host environment.
   */
  public static createAdapter(targetOS?: SupportedTargetOS): IPlatformAdapter {
    const currentPlatform =
      typeof process !== 'undefined' && process.platform ? process.platform : 'linux';
    const os = targetOS || (currentPlatform as SupportedTargetOS);

    switch (os) {
      case 'win32':
        return new WindowsPlatformAdapter();
      case 'darwin':
        return new MacOSPlatformAdapter();
      case 'linux':
        return new LinuxPlatformAdapter();
      case 'mock':
        return new MockPlatformAdapter();
      default:
        // Default fallback to Linux
        return new LinuxPlatformAdapter();
    }
  }
}
