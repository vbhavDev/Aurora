// @aurora/testing entrypoint
// Initial stub. Business logic will be implemented in future milestones.

import { parseVersion } from '@aurora/shared';

export const packageVersion = '0.1.0';

/**
 * Returns package metadata descriptor.
 */
export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/testing',
    purpose: 'Test execution drivers, simulation mock pipelines, and state emitters.',
    version: packageVersion,
    versionInfo: parsed,
  };
}

// Public API signatures for future reference:
/*
export class MockPlatformAdapter { getPlatformInfo(): any; createWindow(): any; }
export function runIntegrationTestSuite(engineInstance: any): Promise<boolean>;
*/
