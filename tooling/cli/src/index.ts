// @aurora/cli entrypoint
// Initial stub. Business logic will be implemented in future milestones.

import { parseVersion } from '@aurora/shared';

export const packageVersion = '0.1.0';

/**
 * Returns package metadata descriptor.
 */
export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/cli',
    purpose:
      'Command-line execution program aiding creators in scaffolding components, compiling theme tokens, and packaging archives.',
    version: packageVersion,
    versionInfo: parsed,
  };
}

// Public API signatures for future reference:
/*
export function parseCLIArgs(args: string[]): Promise<void>;
export function packageComponent(sourceDir: string, outputZip: string): Promise<boolean>;
*/
