// packages/kernel/test/resourceManager.test.ts
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { ResourceManager, ResourceError } from '../src/services/ResourceManager';
import { IResource } from '@aurora/contracts';
import * as path from 'path';
import * as fs from 'fs';

describe('ResourceManager', () => {
  const fixturesDir = path.resolve(__dirname, 'fixtures');
  const textResourcePath = path.join(fixturesDir, 'resource.txt');
  const jsonResourcePath = path.join(fixturesDir, 'resource.json');

  beforeAll(() => {
    if (!fs.existsSync(fixturesDir)) {
      fs.mkdirSync(fixturesDir, { recursive: true });
    }
    fs.writeFileSync(textResourcePath, 'hello from file');
    fs.writeFileSync(jsonResourcePath, JSON.stringify({ message: 'hello json' }));
  });

  afterAll(() => {
    try {
      if (fs.existsSync(textResourcePath)) fs.unlinkSync(textResourcePath);
      if (fs.existsSync(jsonResourcePath)) fs.unlinkSync(jsonResourcePath);
      if (fs.existsSync(fixturesDir)) fs.rmdirSync(fixturesDir);
    } catch (e) {
      // Ignore cleanup issues
    }
  });

  it('should register and retrieve a resource', () => {
    const manager = new ResourceManager();
    const resource: IResource = {
      id: 'test-res',
      type: 'custom',
      uri: 'test://path',
      data: { val: 42 },
    };

    expect(manager.hasResource('test-res')).toBe(false);
    manager.registerResource(resource);

    expect(manager.hasResource('test-res')).toBe(true);
    expect(manager.getResource('test-res')).toBe(resource);
    expect(manager.tryGetResource('test-res')).toBe(resource);

    expect(() => manager.registerResource(resource)).toThrow(ResourceError);
  });

  it('should throw ResourceError when retrieving non-existent resource', () => {
    const manager = new ResourceManager();
    expect(() => manager.getResource('non-existent')).toThrow(ResourceError);
    expect(manager.tryGetResource('non-existent')).toBeUndefined();
  });

  it('should unregister a resource and call its dispose method', async () => {
    const manager = new ResourceManager();
    const disposeSpy = vi.fn();
    const resource: IResource = {
      id: 'disposable-res',
      type: 'custom',
      uri: 'test://path',
      data: {},
      dispose: disposeSpy,
    };

    manager.registerResource(resource);
    await manager.unregisterResource('disposable-res');

    expect(manager.hasResource('disposable-res')).toBe(false);
    expect(disposeSpy).toHaveBeenCalledOnce();
  });

  it('should list all resources and support filtering by type', () => {
    const manager = new ResourceManager();
    const r1: IResource = { id: 'r1', type: 'text', uri: 'u1', data: 'a' };
    const r2: IResource = { id: 'r2', type: 'image', uri: 'u2', data: 'b' };
    const r3: IResource = { id: 'r3', type: 'text', uri: 'u3', data: 'c' };

    manager.registerResource(r1);
    manager.registerResource(r2);
    manager.registerResource(r3);

    const all = manager.listResources();
    expect(all.length).toBe(3);

    const texts = manager.listResources('text');
    expect(texts.length).toBe(2);
    expect(texts).toContain(r1);
    expect(texts).toContain(r3);
  });

  it('should load a resource using a custom loader function', async () => {
    const manager = new ResourceManager();
    const loader = vi.fn().mockReturnValue('loaded data');

    const res = await manager.loadResource('custom://uri', 'custom-type', loader);
    expect(res.id).toBe('custom-type:custom://uri');
    expect(res.type).toBe('custom-type');
    expect(res.data).toBe('loaded data');
    expect(loader).toHaveBeenCalledWith('custom://uri');
    expect(manager.hasResource(res.id)).toBe(true);
  });

  it('should load text and JSON files using default file loader', async () => {
    const manager = new ResourceManager();

    // Text resource
    const textRes = await manager.loadResource(textResourcePath, 'text');
    expect(textRes.data).toBe('hello from file');
    expect(textRes.type).toBe('text');

    // JSON resource
    const jsonRes = await manager.loadResource(jsonResourcePath, 'json');
    expect(jsonRes.data).toEqual({ message: 'hello json' });
    expect(jsonRes.type).toBe('json');
  });

  it('should dispose all registered resources', async () => {
    const manager = new ResourceManager();
    const dispose1 = vi.fn();
    const dispose2 = vi.fn();

    manager.registerResource({
      id: 'res1',
      type: 'custom',
      uri: 'u1',
      data: '1',
      dispose: dispose1,
    });
    manager.registerResource({
      id: 'res2',
      type: 'custom',
      uri: 'u2',
      data: '2',
      dispose: dispose2,
    });

    await manager.dispose();

    expect(manager.listResources().length).toBe(0);
    expect(dispose1).toHaveBeenCalledOnce();
    expect(dispose2).toHaveBeenCalledOnce();
  });
});
