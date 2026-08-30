import { describe, it, expect } from 'vitest';
import { getMetadata, packageVersion } from '../src/index';

describe('@aurora/components package metadata', () => {
  it('should return valid package metadata', () => {
    const meta = getMetadata();
    expect(meta.name).toBe('@aurora/components');
    expect(meta.version).toBe(packageVersion);
    expect(meta.versionInfo.major).toBe(0);
  });
});
