export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export class ComponentValidator {
  public static validateManifest(manifest: unknown): ValidationResult {
    const errors: string[] = [];

    if (!manifest || typeof manifest !== 'object') {
      return { valid: false, errors: ['Manifest must be a non-null object.'] };
    }

    const m = manifest as Record<string, unknown>;

    if (!m.id || typeof m.id !== 'string') {
      errors.push("Manifest missing required string property 'id'.");
    }

    if (!m.name || typeof m.name !== 'string') {
      errors.push("Manifest missing required string property 'name'.");
    }

    if (!m.version || typeof m.version !== 'string') {
      errors.push("Manifest missing required string property 'version'.");
    }

    if (!Array.isArray(m.permissions)) {
      errors.push("Manifest missing required array property 'permissions'.");
    }

    if (!m.entry || typeof m.entry !== 'string') {
      errors.push("Manifest missing required string property 'entry'.");
    }

    if (!m.dimensions || typeof m.dimensions !== 'object') {
      errors.push("Manifest missing required object property 'dimensions'.");
    } else {
      const d = m.dimensions as Record<string, unknown>;
      if (typeof d.minWidth !== 'number' || d.minWidth <= 0) {
        errors.push("Dimensions property 'minWidth' must be a positive number.");
      }
      if (typeof d.minHeight !== 'number' || d.minHeight <= 0) {
        errors.push("Dimensions property 'minHeight' must be a positive number.");
      }
      if (typeof d.defaultWidth !== 'number' || d.defaultWidth < (d.minWidth as number)) {
        errors.push("Dimensions property 'defaultWidth' must be >= 'minWidth'.");
      }
      if (typeof d.defaultHeight !== 'number' || d.defaultHeight < (d.minHeight as number)) {
        errors.push("Dimensions property 'defaultHeight' must be >= 'minHeight'.");
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
