import { parseVersion } from '@aurora/shared';

export const packageVersion = '0.1.0';

export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/sdk',
    purpose:
      'Framework-independent developer API and contract bindings for building Aurora modules, plugins, themes, and extensions.',
    version: packageVersion,
    versionInfo: parsed,
  };
}

// Component SDK
export * from './component/ComponentTypes';
export * from './component/ComponentValidator';

// Plugin SDK
export * from './plugin/PluginTypes';
export * from './plugin/SandboxFileSystem';

// Theme SDK
export * from './theme/ThemeSDK';

// Packaging & Format SDK
export * from './packaging/PackageValidator';
export * from './packaging/PackageBundler';

// Security SDK
export * from './security/ComponentSecurityVerifier';
