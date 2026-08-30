import { describe, it, expect } from 'vitest';
import { ComponentSecurityVerifier, IComponentManifest } from '../src/index';

describe('ComponentSecurityVerifier', () => {
  const validManifest: IComponentManifest = {
    id: 'com.example.widget',
    name: 'Example Widget',
    version: '1.0.0',
    entry: 'index.js',
    permissions: [],
    dimensions: { minWidth: 100, minHeight: 100, defaultWidth: 200, defaultHeight: 200 },
  };

  it('should compute SHA-256 checksum and verify valid package', () => {
    const bundleContent = 'console.log("Hello Aurora Runtime");';
    const checksum = ComponentSecurityVerifier.computeChecksum(bundleContent);

    const result = ComponentSecurityVerifier.verifyPackage(validManifest, bundleContent, checksum);
    expect(result.valid).toBe(true);
    expect(result.checksum).toBe(checksum);
  });

  it('should reject packages with mismatched checksums or invalid signatures', () => {
    const bundleContent = 'console.log("Untampered");';
    const wrongChecksum = 'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff';

    const checksumResult = ComponentSecurityVerifier.verifyPackage(
      validManifest,
      bundleContent,
      wrongChecksum
    );
    expect(checksumResult.valid).toBe(false);
    expect(checksumResult.errors.some((e) => e.includes('Checksum mismatch'))).toBe(true);

    const sigResult = ComponentSecurityVerifier.verifyPackage(
      validManifest,
      bundleContent,
      undefined,
      'invalid-sig-payload'
    );
    expect(sigResult.valid).toBe(false);
    expect(sigResult.errors.some((e) => e.includes('Invalid digital signature'))).toBe(true);
  });
});
