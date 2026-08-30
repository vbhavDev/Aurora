export interface ComponentDimensions {
  minWidth: number;
  minHeight: number;
  defaultWidth: number;
  defaultHeight: number;
}

export interface IComponentManifest {
  id: string;
  name: string;
  version: string;
  author?: string;
  description?: string;
  category?: string;
  permissions: string[];
  entry: string;
  dimensions: ComponentDimensions;
  configSchema?: Record<string, unknown>;
}

export interface IComponentContext {
  componentId: string;
  config: Record<string, unknown>;
  emitEvent: (topic: string, data: unknown) => void;
  onEvent: (topic: string, handler: (data: unknown) => void) => () => void;
}

export abstract class BaseComponent<TConfig = any> {
  protected manifest: IComponentManifest;
  protected context: IComponentContext;

  constructor(manifest: IComponentManifest, context?: Partial<IComponentContext>) {
    this.manifest = manifest;
    const defaultConfig = this.getDefaultConfig();
    this.context = {
      componentId: manifest.id,
      config: { ...defaultConfig, ...(context?.config || {}) },
      emitEvent: context?.emitEvent || (() => {}),
      onEvent: context?.onEvent || (() => () => {}),
    };
  }

  protected getDefaultConfig(): TConfig {
    return {} as TConfig;
  }

  public getManifest(): IComponentManifest {
    return this.manifest;
  }

  public getConfig(): TConfig {
    return this.context.config as TConfig;
  }

  public async mount(): Promise<void> {}
  public async unmount(): Promise<void> {}
  abstract render(): unknown;

  public updateConfig(newConfig: Partial<TConfig>): void {
    this.context.config = { ...this.context.config, ...newConfig };
  }
}
