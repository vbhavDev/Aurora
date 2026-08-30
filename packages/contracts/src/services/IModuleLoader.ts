// packages/contracts/src/services/IModuleLoader.ts
import { ServiceToken } from './ServiceToken';

export interface IModuleInfo {
  id: string;
  name: string;
  version: string;
  dependencies?: string[];
}

export interface IModule {
  info: IModuleInfo;
  instance: any;
  init?(): Promise<void> | void;
  shutdown?(): Promise<void> | void;
}

export interface IModuleLoader {
  load(modulePath: string): Promise<IModule>;
  unload(moduleId: string): Promise<void>;
  getModules(): ReadonlyArray<IModule>;
  getModule(moduleId: string): IModule | undefined;
  hasModule(moduleId: string): boolean;
}

export const IModuleLoader = new ServiceToken<IModuleLoader>('IModuleLoader');
