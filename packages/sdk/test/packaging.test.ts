import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { PackageBundler, PackageValidator } from '../src/index';

describe('Package Format & Bundler', () => {
  const tmpDir = path.join(__dirname, '__tmp_test_package__');
  const archivePath = path.join(tmpDir, 'test-widget.aurora');

  beforeEach(() => {
    if (fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
    fs.mkdirSync(tmpDir, { recursive: true });
  });

  afterEach(() => {
    if (fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('should validate package permissions correctly', () => {
    const validManifest = {
      id: 'test.widget',
      name: 'Test Widget',
      version: '1.0.0',
      type: 'component',
      permissions: ['storage:read', 'system:metrics'],
    };

    const res = PackageValidator.validatePackageManifest(validManifest);
    expect(res.valid).toBe(true);

    const invalidManifest = {
      id: 'test.widget',
      name: 'Test Widget',
      version: '1.0.0',
      type: 'component',
      permissions: ['unapproved:danger_perm'],
    };

    const invalidRes = PackageValidator.validatePackageManifest(invalidManifest);
    expect(invalidRes.valid).toBe(false);
    expect(invalidRes.errors[0]).toContain('Unapproved security permission requested');
  });

  it('should bundle source files into .aurora zip archive and unpack successfully', async () => {
    const sourceDir = path.join(tmpDir, 'source');
    fs.mkdirSync(sourceDir, { recursive: true });

    const manifest = {
      id: 'org.aurora.demo',
      name: 'Demo Widget',
      version: '1.0.0',
      type: 'component',
      permissions: ['storage:read'],
      entry: 'index.js',
    };

    fs.writeFileSync(path.join(sourceDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
    fs.writeFileSync(path.join(sourceDir, 'index.js'), 'console.log("Hello Aurora!");');

    const success = await PackageBundler.bundle({
      sourceDir,
      outputPath: archivePath,
    });
    expect(success).toBe(true);
    expect(fs.existsSync(archivePath)).toBe(true);

    const unpacked = PackageBundler.unpack(archivePath);
    expect(unpacked.manifest.id).toBe('org.aurora.demo');
    expect(unpacked.files['index.js']).toBe('console.log("Hello Aurora!");');
  });
});
