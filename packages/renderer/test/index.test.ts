import { describe, it, expect } from 'vitest';
import { getMetadata, packageVersion } from '../src/index';

describe('@aurora/renderer', () => {
  it('should return package metadata descriptor', () => {
    const meta = getMetadata();
    expect(meta.name).toBe('@aurora/renderer');
    expect(meta.version).toBe(packageVersion);
  });
});
