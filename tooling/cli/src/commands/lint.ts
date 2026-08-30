import * as fs from 'fs';
import * as path from 'path';
import { PackageValidator } from '@aurora/sdk';

export function lintProject(projectDir: string): {
  valid: boolean;
  errors: string[];
} {
  const manifestPath = path.join(projectDir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    return {
      valid: false,
      errors: [`manifest.json not found in directory '${projectDir}'.`],
    };
  }

  try {
    const raw = fs.readFileSync(manifestPath, 'utf-8');
    const parsed = JSON.parse(raw);
    return PackageValidator.validatePackageManifest(parsed);
  } catch (err) {
    return {
      valid: false,
      errors: [`Failed to parse manifest.json: ${(err as Error).message || err}`],
    };
  }
}
