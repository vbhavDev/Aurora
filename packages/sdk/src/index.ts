import { parseVersion } from '@aurora/shared';

export const packageVersion = '0.1.0';

export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/sdk',
    purpose:
      'Framework-independent developer API and contract bindings for building Aurora modules and hosts integrations.',
    version: packageVersion,
    versionInfo: parsed,
  };
}

// Framework independent exports and extension contract points
export interface ComponentManifest {
  name: string;
  version: string;
  permissions: string[];
}

export interface IComponentFactory {
  create(manifest: ComponentManifest): any;
}
