import { describe, it, expect } from 'vitest';
import { PlatformFactory } from '../src/core/PlatformFactory';

describe('PlatformFactory', () => {
  it('should instantiate LinuxPlatformAdapter for linux target', () => {
    const adapter = PlatformFactory.createAdapter('linux');
    expect(adapter.name).toBe('Linux');
    expect(adapter.getDisplays().length).toBeGreaterThan(0);
  });

  it('should instantiate WindowsPlatformAdapter for win32 target', () => {
    const adapter = PlatformFactory.createAdapter('win32');
    expect(adapter.name).toBe('Windows');
    expect(adapter.getDisplays().length).toBeGreaterThan(0);
  });

  it('should instantiate MacOSPlatformAdapter for darwin target', () => {
    const adapter = PlatformFactory.createAdapter('darwin');
    expect(adapter.name).toBe('macOS');
    expect(adapter.getDisplays().length).toBeGreaterThan(0);
  });

  it('should instantiate MockPlatformAdapter for mock target', () => {
    const adapter = PlatformFactory.createAdapter('mock');
    expect(adapter.name).toBe('Mock');
    expect(adapter.getDisplays().length).toBeGreaterThan(0);
  });
});
