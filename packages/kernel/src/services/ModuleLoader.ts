// packages/kernel/src/services/ModuleLoader.ts
import { IModule, IModuleLoader, IModuleInfo } from '@aurora/contracts';
import * as path from 'path';
import * as fs from 'fs';

export class ModuleLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ModuleLoadError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ModuleLoader implements IModuleLoader {
  private readonly loadedModules = new Map<string, IModule>();
  private readonly pathToId = new Map<string, string>();

  public async load(modulePath: string): Promise<IModule> {
    const resolvedPath = path.resolve(modulePath);

    if (!fs.existsSync(resolvedPath)) {
      throw new ModuleLoadError(`Module file not found at path: ${resolvedPath}`);
    }

    if (this.pathToId.has(resolvedPath)) {
      const existingId = this.pathToId.get(resolvedPath)!;
      return this.loadedModules.get(existingId)!;
    }

    try {
      // Dynamic import
      const moduleUrl = `file://${resolvedPath}`;
      const exports = await import(moduleUrl);

      // Resolve descriptor
      const moduleDescriptor: any = exports.module || exports.default || exports;

      if (!moduleDescriptor || typeof moduleDescriptor !== 'object') {
        throw new ModuleLoadError(`Module at ${modulePath} does not export a valid object.`);
      }

      const info = moduleDescriptor.info as IModuleInfo;
      if (!info || !info.id || !info.name || !info.version) {
        throw new ModuleLoadError(
          `Module at ${modulePath} is missing required 'info' metadata (id, name, version).`
        );
      }

      if (this.loadedModules.has(info.id)) {
        throw new ModuleLoadError(
          `Module with ID '${info.id}' is already loaded from a different path.`
        );
      }

      // Check dependencies
      if (info.dependencies) {
        for (const depId of info.dependencies) {
          if (!this.loadedModules.has(depId)) {
            throw new ModuleLoadError(
              `Missing dependency '${depId}' required by module '${info.id}'.`
            );
          }
        }
      }

      const moduleInstance: IModule = {
        info,
        instance: moduleDescriptor.instance || moduleDescriptor,
        init:
          typeof moduleDescriptor.init === 'function'
            ? moduleDescriptor.init.bind(moduleDescriptor)
            : undefined,
        shutdown:
          typeof moduleDescriptor.shutdown === 'function'
            ? moduleDescriptor.shutdown.bind(moduleDescriptor)
            : undefined,
      };

      // Call init if present
      if (moduleInstance.init) {
        await moduleInstance.init();
      }

      this.loadedModules.set(info.id, moduleInstance);
      this.pathToId.set(resolvedPath, info.id);

      return moduleInstance;
    } catch (error: any) {
      if (error instanceof ModuleLoadError) {
        throw error;
      }
      throw new ModuleLoadError(
        `Failed to load module at ${modulePath}: ${error.message || error}`
      );
    }
  }

  public async unload(moduleId: string): Promise<void> {
    const loaded = this.loadedModules.get(moduleId);
    if (!loaded) {
      return;
    }

    // Check if any other loaded module depends on this one
    for (const other of this.loadedModules.values()) {
      if (other.info.dependencies?.includes(moduleId)) {
        throw new ModuleLoadError(
          `Cannot unload module '${moduleId}' because module '${other.info.id}' depends on it.`
        );
      }
    }

    // Call shutdown if present
    if (loaded.shutdown) {
      try {
        await loaded.shutdown();
      } catch (error: any) {
        throw new ModuleLoadError(
          `Failed to shut down module '${moduleId}' during unload: ${error.message || error}`
        );
      }
    }

    this.loadedModules.delete(moduleId);
    // Remove from path map
    for (const [path, id] of this.pathToId.entries()) {
      if (id === moduleId) {
        this.pathToId.delete(path);
        break;
      }
    }
  }

  public getModules(): ReadonlyArray<IModule> {
    return Object.freeze(Array.from(this.loadedModules.values()));
  }

  public getModule(moduleId: string): IModule | undefined {
    return this.loadedModules.get(moduleId);
  }

  public hasModule(moduleId: string): boolean {
    return this.loadedModules.has(moduleId);
  }

  public async dispose(): Promise<void> {
    // Unload all modules in reverse order (LIFO)
    const moduleIds = Array.from(this.loadedModules.keys()).reverse();
    for (const id of moduleIds) {
      try {
        await this.unload(id);
      } catch (e) {
        // Log error and continue unloading others to avoid partial leak
        console.error(`Error during module loader disposal for module ${id}:`, e);
      }
    }
  }
}
