export interface IPluginManifest {
  id: string;
  name: string;
  version: string;
  author?: string;
  description?: string;
  permissions: string[];
  entry: string;
  backgroundWorker?: boolean;
}

export interface IPluginContext {
  pluginId: string;
  storagePath: string;
  allowedPermissions: Set<string>;
  publishEvent: (topic: string, payload: unknown) => void;
  subscribeEvent: (topic: string, handler: (payload: unknown) => void) => () => void;
}

export abstract class BasePlugin {
  protected context: IPluginContext;

  constructor(context: IPluginContext) {
    this.context = context;
  }

  abstract onInit(): Promise<void>;
  abstract onStart(): Promise<void>;
  abstract onStop(): Promise<void>;
  abstract onDestroy(): Promise<void>;

  public hasPermission(permission: string): boolean {
    return this.context.allowedPermissions.has(permission);
  }
}
