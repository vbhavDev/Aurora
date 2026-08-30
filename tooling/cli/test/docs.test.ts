import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { exportDocs } from '../src/index';

describe('CLI exportDocs Command', () => {
  const tempDir = path.join(__dirname, 'temp-docs-test');
  const vaultDir = path.join(tempDir, 'vault');
  const outputDir = path.join(tempDir, 'docs-portal');

  beforeEach(() => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
    fs.mkdirSync(vaultDir, { recursive: true });
    fs.writeFileSync(
      path.join(vaultDir, 'Overview.md'),
      '# Overview\nSee [[Architecture]] for details.'
    );
  });

  afterEach(() => {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('should export Obsidian vault markdown files into developer documentation portal', () => {
    const res = exportDocs({ vaultDir, outputDir });
    expect(res.exportedCount).toBe(1);
    expect(fs.existsSync(path.join(outputDir, 'Overview.md'))).toBe(true);

    const content = fs.readFileSync(path.join(outputDir, 'Overview.md'), 'utf-8');
    expect(content).toContain('[Architecture](Architecture.md)');
  });
});
