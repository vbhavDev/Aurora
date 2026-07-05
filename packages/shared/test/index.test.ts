import { describe, it, expect } from 'vitest';
import { getMetadata, packageVersion } from '../src/index';

describe('@aurora/shared', () => {
  it('should return package metadata descriptor', () => {
    const meta = getMetadata();
    expect(meta.name).toBe('@aurora/shared');
    expect(meta.version).toBe(packageVersion);
  });
});
