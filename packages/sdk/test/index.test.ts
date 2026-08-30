import { describe, it, expect } from 'vitest';
import { getMetadata, packageVersion } from '../src/index';

describe('@aurora/sdk', () => {
  it('should return package metadata descriptor', () => {
    const meta = getMetadata();
    expect(meta.name).toBe('@aurora/sdk');
    expect(meta.version).toBe(packageVersion);
  });
});
