// packages/kernel/src/services/ResourceManager.ts
import { IResource, IResourceManager } from '@aurora/contracts';
import * as path from 'path';
import * as fs from 'fs';

export class ResourceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ResourceError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ResourceManager implements IResourceManager {
  private readonly resources = new Map<string, IResource>();

  public registerResource(resource: IResource): void {
    if (!resource || !resource.id || !resource.type || !resource.uri) {
      throw new ResourceError('Invalid resource descriptor. id, type, and uri are required.');
    }
    if (this.resources.has(resource.id)) {
      throw new ResourceError(`Resource with ID '${resource.id}' is already registered.`);
    }
    this.resources.set(resource.id, resource);
  }

  public async unregisterResource(resourceId: string): Promise<void> {
    const resource = this.resources.get(resourceId);
    if (!resource) {
      return;
    }
    this.resources.delete(resourceId);

    if (resource.dispose) {
      try {
        await resource.dispose();
      } catch (error: any) {
        throw new ResourceError(
          `Failed to dispose resource '${resourceId}': ${error.message || error}`
        );
      }
    }
  }

  public getResource<T = any>(resourceId: string): IResource<T> {
    const resource = this.resources.get(resourceId);
    if (!resource) {
      throw new ResourceError(`Resource with ID '${resourceId}' not found.`);
    }
    return resource;
  }

  public tryGetResource<T = any>(resourceId: string): IResource<T> | undefined {
    return this.resources.get(resourceId);
  }

  public hasResource(resourceId: string): boolean {
    return this.resources.has(resourceId);
  }

  public listResources(type?: string): ReadonlyArray<IResource> {
    const list = Array.from(this.resources.values());
    if (type) {
      return Object.freeze(list.filter((r) => r.type === type));
    }
    return Object.freeze(list);
  }

  public async loadResource(
    uri: string,
    type: string,
    loader?: (uri: string) => Promise<any> | any
  ): Promise<IResource> {
    let data: any;

    try {
      if (loader) {
        data = await loader(uri);
      } else {
        // Default filesystem loader
        const resolvedPath = path.resolve(uri);
        if (!fs.existsSync(resolvedPath)) {
          throw new ResourceError(`File not found at uri path: ${uri}`);
        }

        if (type === 'json') {
          const content = await fs.promises.readFile(resolvedPath, 'utf-8');
          data = JSON.parse(content);
        } else if (type === 'text') {
          data = await fs.promises.readFile(resolvedPath, 'utf-8');
        } else if (type === 'binary') {
          data = await fs.promises.readFile(resolvedPath);
        } else {
          throw new ResourceError(`No default loader available for resource type: ${type}`);
        }
      }

      const id = `${type}:${uri}`;
      const resource: IResource = {
        id,
        type,
        uri,
        data,
        size:
          data instanceof Buffer
            ? data.length
            : typeof data === 'string'
              ? Buffer.byteLength(data)
              : undefined,
        metadata: {
          loadedAt: Date.now(),
        },
      };

      this.registerResource(resource);
      return resource;
    } catch (error: any) {
      if (error instanceof ResourceError) {
        throw error;
      }
      throw new ResourceError(`Failed to load resource from '${uri}': ${error.message || error}`);
    }
  }

  public async dispose(): Promise<void> {
    const resourceIds = Array.from(this.resources.keys());
    for (const id of resourceIds) {
      try {
        await this.unregisterResource(id);
      } catch (e) {
        console.error(`Error disposing resource ${id}:`, e);
      }
    }
  }
}
