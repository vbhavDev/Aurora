// @aurora/shared entrypoint
// Initial stub. Business logic will be implemented in future milestones.

export const packageVersion = '0.1.0';

export interface VersionInfo {
  major: number;
  minor: number;
  patch: number;
}

export function parseVersion(versionStr: string): VersionInfo {
  const parts = versionStr.split('.').map(Number);
  return {
    major: parts[0] || 0,
    minor: parts[1] || 0,
    patch: parts[2] || 0,
  };
}

/**
 * Returns package metadata descriptor.
 */
export function getMetadata() {
  return {
    name: '@aurora/shared',
    purpose:
      'Common utilities, helpers, type declarations, and configuration schemas shared across all Aurora packages.',
    version: packageVersion,
  };
}
