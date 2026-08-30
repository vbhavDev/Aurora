// packages/contracts/src/services/IResourceManager.ts
import { ServiceToken } from './ServiceToken';

export interface IResource<T = any> {
  id: string;
  type: string;
  uri: string;
  data: T;
  size?: number;
  metadata?: Record<string, any>;
  dispose?(): Promise<void> | void;
}

export interface IResourceManager {
  registerResource(resource: IResource<any>): void;
  unregisterResource(resourceId: string): Promise<void>;
  getResource<T = any>(resourceId: string): IResource<T>;
  tryGetResource<T = any>(resourceId: string): IResource<T> | undefined;
  hasResource(resourceId: string): boolean;
  listResources(type?: string): ReadonlyArray<IResource<any>>;
  loadResource<T = any>(
    uri: string,
    type: string,
    loader?: (uri: string) => Promise<T> | T
  ): Promise<IResource<T>>;
  dispose(): Promise<void>;
}

export const IResourceManager = new ServiceToken<IResourceManager>('IResourceManager');
