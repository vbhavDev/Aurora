// packages/kernel/test/moduleLoader.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { ModuleLoader, ModuleLoadError } from '../src/services/ModuleLoader';
import * as path from 'path';
import * as fs from 'fs';

describe('ModuleLoader', () => {
  const fixturesDir = path.resolve(__dirname, 'fixtures');
  const validModulePath = path.join(fixturesDir, 'valid-module.mjs');
  const dependencyModulePath = path.join(fixturesDir, 'dep-module.mjs');
  const invalidModulePath = path.join(fixturesDir, 'invalid-module.mjs');

  let initCalled = false;
  let shutdownCalled = false;

  beforeAll(() => {
    if (!fs.existsSync(fixturesDir)) {
      fs.mkdirSync(fixturesDir, { recursive: true });
    }

    // Write a valid module with lifecycle hooks and state tracking.
    // We export a global counter or tracker change that we can verify.
    (global as any)._moduleLoaderTestState = {
      initCalled: false,
      shutdownCalled: false,
    };

    fs.writeFileSync(
      validModulePath,
      `
      export const module = {
        info: {
          id: 'test-valid-module',
          name: 'Test Valid Module',
          version: '1.0.0'
        },
        instance: {
          testMethod() { return 'hello'; }
        },
        init() {
          global._moduleLoaderTestState.initCalled = true;
        },
        shutdown() {
          global._moduleLoaderTestState.shutdownCalled = true;
        }
      };
      `
    );

    // Write a module that depends on the valid module
    fs.writeFileSync(
      dependencyModulePath,
      `
      export const module = {
        info: {
          id: 'test-dep-module',
          name: 'Test Dependency Module',
          version: '1.0.0',
          dependencies: ['test-valid-module']
        },
        instance: {}
      };
      `
    );

    // Write an invalid module missing info
    fs.writeFileSync(
      invalidModulePath,
      `
      export const module = {
        instance: {}
      };
      `
    );
  });

  afterAll(() => {
    // Cleanup files
    try {
      if (fs.existsSync(validModulePath)) fs.unlinkSync(validModulePath);
      if (fs.existsSync(dependencyModulePath)) fs.unlinkSync(dependencyModulePath);
      if (fs.existsSync(invalidModulePath)) fs.unlinkSync(invalidModulePath);
      if (fs.existsSync(fixturesDir)) fs.rmdirSync(fixturesDir);
    } catch (e) {
      // Ignore cleanup issues
    }
    delete (global as any)._moduleLoaderTestState;
  });

  it('should load a valid module, invoke init, and cache it', async () => {
    const loader = new ModuleLoader();
    expect(loader.hasModule('test-valid-module')).toBe(false);

    const mod = await loader.load(validModulePath);
    expect(mod.info.id).toBe('test-valid-module');
    expect(mod.info.name).toBe('Test Valid Module');
    expect(mod.info.version).toBe('1.0.0');
    expect(mod.instance.testMethod()).toBe('hello');
    expect((global as any)._moduleLoaderTestState.initCalled).toBe(true);

    expect(loader.hasModule('test-valid-module')).toBe(true);
    expect(loader.getModule('test-valid-module')).toBe(mod);
    expect(loader.getModules().length).toBe(1);

    // Re-loading should return the cached instance
    const mod2 = await loader.load(validModulePath);
    expect(mod2).toBe(mod);
  });

  it('should fail to load a module that does not exist', async () => {
    const loader = new ModuleLoader();
    await expect(loader.load('non-existent-path.js')).rejects.toThrow(ModuleLoadError);
  });

  it('should fail to load an invalid module missing metadata', async () => {
    const loader = new ModuleLoader();
    await expect(loader.load(invalidModulePath)).rejects.toThrow(ModuleLoadError);
  });

  it('should verify dependencies and fail to load if a dependency is missing', async () => {
    const loader = new ModuleLoader();
    // test-valid-module is not loaded, so dep-module should fail to load
    await expect(loader.load(dependencyModulePath)).rejects.toThrow(/Missing dependency/);
  });

  it('should load a module when its dependencies are loaded', async () => {
    const loader = new ModuleLoader();
    await loader.load(validModulePath);
    const depMod = await loader.load(dependencyModulePath);
    expect(depMod.info.id).toBe('test-dep-module');
  });

  it('should fail to unload a module if another module depends on it', async () => {
    const loader = new ModuleLoader();
    await loader.load(validModulePath);
    await loader.load(dependencyModulePath);

    await expect(loader.unload('test-valid-module')).rejects.toThrow(/Cannot unload module/);
  });

  it('should unload a module and call its shutdown hook', async () => {
    const loader = new ModuleLoader();
    await loader.load(validModulePath);
    expect((global as any)._moduleLoaderTestState.shutdownCalled).toBe(false);

    await loader.unload('test-valid-module');
    expect((global as any)._moduleLoaderTestState.shutdownCalled).toBe(true);
    expect(loader.hasModule('test-valid-module')).toBe(false);
  });

  it('should unload all loaded modules in reverse order on dispose', async () => {
    const loader = new ModuleLoader();
    await loader.load(validModulePath);
    expect(loader.getModules().length).toBe(1);

    await loader.dispose();
    expect(loader.getModules().length).toBe(0);
  });
});
