import { describe, it, expect } from 'vitest';
import { SandboxFileSystem } from '../src/index';

describe('Plugin SDK SandboxFileSystem', () => {
  it('should resolve allowed path inside root', () => {
    const sandbox = new SandboxFileSystem('/tmp/aurora-plugin-data');
    const resolved = sandbox.resolvePath('config/settings.json');
    expect(resolved).toBe('/tmp/aurora-plugin-data/config/settings.json');
  });

  it('should throw error when path attempts directory traversal escaping root', () => {
    const sandbox = new SandboxFileSystem('/tmp/aurora-plugin-data');
    expect(() => sandbox.resolvePath('../../etc/passwd')).toThrowError(/Access denied/);
  });
});
