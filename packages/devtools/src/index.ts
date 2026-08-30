// @aurora/devtools entrypoint
// Initial stub. Business logic will be implemented in future milestones.

import { parseVersion } from '@aurora/shared';

export const packageVersion = '0.1.0';

/**
 * Returns package metadata descriptor.
 */
export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/devtools',
    purpose: 'Diagnostic systems telemetry panels, overlay widgets, and profiling interfaces.',
    version: packageVersion,
    versionInfo: parsed,
  };
}

// Public API signatures for future reference:
/*
export class TelemetryPanel { mount(container: any): void; unmount(): void; getMetrics(): { fps: number; memory: number; }; }
*/
