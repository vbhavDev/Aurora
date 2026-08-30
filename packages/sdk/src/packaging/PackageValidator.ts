export type AuroraPackageType = 'component' | 'plugin' | 'theme';

export interface IAuroraPackageManifest {
  id: string;
  name: string;
  version: string;
  type: AuroraPackageType;
  author?: string;
  description?: string;
  permissions: string[];
  entry?: string;
  signature?: string;
}

export interface PackageValidationResult {
  valid: boolean;
  type?: AuroraPackageType;
  errors: string[];
}

export class PackageValidator {
  public static ALLOWED_PERMISSIONS = new Set([
    'storage:read',
    'storage:write',
    'system:metrics',
    'network:fetch',
    'eventbus:pubsub',
    'window:bounds',
  ]);

  public static validatePackageManifest(manifest: unknown): PackageValidationResult {
    const errors: string[] = [];

    if (!manifest || typeof manifest !== 'object') {
      return { valid: false, errors: ['Package manifest must be an object.'] };
    }

    const m = manifest as Record<string, unknown>;

    if (!m.id || typeof m.id !== 'string') {
      errors.push("Package manifest missing string 'id'.");
    }

    if (!m.name || typeof m.name !== 'string') {
      errors.push("Package manifest missing string 'name'.");
    }

    if (!m.version || typeof m.version !== 'string') {
      errors.push("Package manifest missing string 'version'.");
    }

    const validTypes: AuroraPackageType[] = ['component', 'plugin', 'theme'];
    if (!m.type || !validTypes.includes(m.type as AuroraPackageType)) {
      errors.push("Package manifest property 'type' must be 'component', 'plugin', or 'theme'.");
    }

    if (!Array.isArray(m.permissions)) {
      errors.push("Package manifest missing array 'permissions'.");
    } else {
      for (const perm of m.permissions) {
        if (typeof perm !== 'string') {
          errors.push(`Invalid permission entry: ${perm}`);
        } else if (!this.ALLOWED_PERMISSIONS.has(perm)) {
          errors.push(`Unapproved security permission requested: '${perm}'.`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      type: m.type as AuroraPackageType,
      errors,
    };
  }
}
