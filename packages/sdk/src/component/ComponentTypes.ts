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

export abstract class BaseComponent {
  protected context: IComponentContext;

  constructor(context: IComponentContext) {
    this.context = context;
  }

  abstract mount(): Promise<void>;
  abstract unmount(): Promise<void>;
  abstract render(): unknown;

  public updateConfig(newConfig: Record<string, unknown>): void {
    this.context.config = { ...this.context.config, ...newConfig };
  }
}
