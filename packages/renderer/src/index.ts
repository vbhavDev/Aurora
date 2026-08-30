import { parseVersion } from '@aurora/shared';
import { IRenderBackend, IRenderTarget } from '@aurora/contracts';

export const packageVersion = '0.1.0';

export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/renderer',
    purpose:
      'GPU-accelerated desktop drawing canvas pipeline abstractions. Backend-independent, with zero direct graphics API bindings.',
    version: packageVersion,
    versionInfo: parsed,
  };
}

// Backend-independent compositor abstractions and scheduler
// TODO: Implement Canvas texture coordinate mapper
// TODO: Implement frame time sync regulator

export class DesktopRenderer implements IRenderBackend {
  private target: IRenderTarget | null = null;

  init(target: IRenderTarget): void {
    this.target = target;
  }

  render(_sceneData: any): void {
    if (!this.target) {
      throw new Error('Renderer not initialized');
    }
  }

  resize(width: number, height: number): void {
    if (this.target) {
      this.target.width = width;
      this.target.height = height;
    }
  }

  destroy(): void {
    this.target = null;
  }
}
