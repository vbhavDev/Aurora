import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { initProject, lintProject, packProject, devProject } from '../src/index';

describe('Aurora CLI Commands', () => {
  const tmpDir = path.join(__dirname, '__tmp_cli_test__');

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

  it('should scaffold a new component project via init', () => {
    const target = path.join(tmpDir, 'my-widget');
    const created = initProject({
      type: 'component',
      name: 'My Widget',
      targetDir: target,
    });
    expect(created).toBe(target);
    expect(fs.existsSync(path.join(target, 'manifest.json'))).toBe(true);
    expect(fs.existsSync(path.join(target, 'src', 'index.ts'))).toBe(true);
  });

  it('should lint a scaffolded manifest successfully', () => {
    const target = path.join(tmpDir, 'lint-widget');
    initProject({
      type: 'component',
      name: 'Lint Widget',
      targetDir: target,
    });

    const result = lintProject(target);
    expect(result.valid).toBe(true);
  });

  it('should pack a scaffolded project into a .aurora archive file', async () => {
    const target = path.join(tmpDir, 'pack-widget');
    const outputAurora = path.join(tmpDir, 'pack-widget.aurora');

    initProject({
      type: 'component',
      name: 'Pack Widget',
      targetDir: target,
    });

    const success = await packProject({
      sourceDir: target,
      outputPath: outputAurora,
    });

    expect(success).toBe(true);
    expect(fs.existsSync(outputAurora)).toBe(true);
  });

  it('should start and stop a dev session for a scaffolded project', async () => {
    const target = path.join(tmpDir, 'dev-widget');
    initProject({
      type: 'component',
      name: 'Dev Widget',
      targetDir: target,
    });

    const session = await devProject({ projectDir: target });
    expect(session).toBeDefined();
    expect(session.devToolsBridge.isConnected()).toBe(true);
    session.stop();
    expect(session.devToolsBridge.isConnected()).toBe(false);
  });
});
