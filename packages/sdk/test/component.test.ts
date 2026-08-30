import { describe, it, expect } from 'vitest';
import { ComponentValidator, IComponentManifest } from '../src/index';

describe('Component SDK Validator', () => {
  it('should validate a correct component manifest', () => {
    const validManifest: IComponentManifest = {
      id: 'org.aurora.clock',
      name: 'Aurora Clock',
      version: '1.0.0',
      permissions: ['storage:read'],
      entry: 'dist/index.js',
      dimensions: {
        minWidth: 100,
        minHeight: 100,
        defaultWidth: 300,
        defaultHeight: 200,
      },
    };

    const result = ComponentValidator.validateManifest(validManifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should fail on invalid dimensions or missing id', () => {
    const invalidManifest = {
      name: 'Invalid Component',
      version: '1.0.0',
      permissions: [],
      entry: 'index.js',
      dimensions: {
        minWidth: 500,
        minHeight: 500,
        defaultWidth: 200, // Invalid: default < minWidth
        defaultHeight: 200,
      },
    };

    const result = ComponentValidator.validateManifest(invalidManifest);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
