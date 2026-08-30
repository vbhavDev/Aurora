import { BaseComponent, IComponentManifest } from '@aurora/sdk';

export interface LaunchableApp {
  id: string;
  name: string;
  icon?: string;
  category: string;
  command: string;
}

export interface LauncherConfig {
  maxResults: number;
  placeholderText: string;
}

export class LauncherComponent extends BaseComponent<LauncherConfig> {
  public static readonly MANIFEST: IComponentManifest = {
    id: 'aurora.component.launcher',
    name: 'Quick Application Launcher',
    version: '1.0.0',
    description: 'Spotlight-style quick application search and launcher bar.',
    author: 'Aurora Team',
    entry: 'src/index.ts',
    dimensions: {
      minWidth: 300,
      minHeight: 60,
      defaultWidth: 480,
      defaultHeight: 80,
    },
    category: 'navigation',
    permissions: ['system:execute'],
  };

  private indexedApps: Map<string, LaunchableApp> = new Map();

  protected getDefaultConfig(): LauncherConfig {
    return {
      maxResults: 6,
      placeholderText: 'Type to search apps...',
    };
  }

  public registerApp(app: LaunchableApp): void {
    this.indexedApps.set(app.id, app);
  }

  public unregisterApp(appId: string): void {
    this.indexedApps.delete(appId);
  }

  public searchApps(query: string): LaunchableApp[] {
    const config = this.getConfig();
    if (!query.trim()) return Array.from(this.indexedApps.values()).slice(0, config.maxResults);

    const q = query.toLowerCase();
    const results: LaunchableApp[] = [];

    for (const app of this.indexedApps.values()) {
      if (app.name.toLowerCase().includes(q) || app.category.toLowerCase().includes(q)) {
        results.push(app);
      }
    }

    return results.slice(0, config.maxResults);
  }

  public launch(appId: string): boolean {
    const app = this.indexedApps.get(appId);
    if (!app) return false;
    return true;
  }

  public render(): string {
    const config = this.getConfig();
    return [
      `<div class="launcher-bar">`,
      `  <input type="text" class="launcher-input" placeholder="${config.placeholderText}" />`,
      `  <div class="launcher-results"></div>`,
      `</div>`,
    ].join('\n');
  }
}
