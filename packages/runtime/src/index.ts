import { parseVersion } from '@aurora/shared';
import { IWindow } from '@aurora/contracts';

export const packageVersion = '0.1.0';

export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/runtime',
    purpose:
      'Coordination runtime managing workspaces, active scenes, layering logic, components sandboxes, and theme state variables.',
    version: packageVersion,
    versionInfo: parsed,
  };
}

export interface Workspace {
  id: string;
  name: string;
  windows: IWindow[];
}

// TODO: Implement Active Workspace State management
// TODO: Implement Active Scene Composition mapping
// TODO: Implement Theme Variables manager

export class WorkspaceManager {
  private activeWorkspace: Workspace | null = null;

  async loadWorkspace(id: string): Promise<Workspace> {
    this.activeWorkspace = {
      id,
      name: 'Default Workspace',
      windows: [],
    };
    return this.activeWorkspace;
  }

  getActiveWorkspace(): Workspace | null {
    return this.activeWorkspace;
  }
}
