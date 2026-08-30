import { PackageValidator, IAuroraPackageManifest } from './PackageValidator';

export interface BundleOptions {
  sourceDir: string;
  outputPath: string;
}

export class PackageBundler {
  public static async bundle(options: BundleOptions): Promise<boolean> {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const fs = require('fs');
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const path = require('path');
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const zlib = require('zlib');

    const manifestPath = path.join(options.sourceDir, 'manifest.json');
    if (!fs.existsSync(manifestPath)) {
      throw new Error(`manifest.json not found in ${options.sourceDir}`);
    }

    const rawManifest = fs.readFileSync(manifestPath, 'utf-8');
    let manifest: IAuroraPackageManifest;
    try {
      manifest = JSON.parse(rawManifest);
    } catch {
      throw new Error('Failed to parse manifest.json: Invalid JSON format.');
    }

    const validation = PackageValidator.validatePackageManifest(manifest);
    if (!validation.valid) {
      throw new Error(`Package manifest validation failed:\n- ${validation.errors.join('\n- ')}`);
    }

    // Read directory files to archive
    const filesMap: Record<string, string> = {};
    const readDirRecursive = (dir: string, base: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        const relPath = path.join(base, entry.name);
        if (entry.isDirectory()) {
          readDirRecursive(fullPath, relPath);
        } else {
          filesMap[relPath] = fs.readFileSync(fullPath, 'utf-8');
        }
      }
    };

    readDirRecursive(options.sourceDir, '');

    const archivePayload = JSON.stringify({
      manifest,
      files: filesMap,
      createdAt: new Date().toISOString(),
    });

    const compressed = zlib.gzipSync(Buffer.from(archivePayload, 'utf-8'));

    const outputDir = path.dirname(options.outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(options.outputPath, compressed);
    return true;
  }

  public static unpack(auroraFilePath: string): {
    manifest: IAuroraPackageManifest;
    files: Record<string, string>;
  } {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const fs = require('fs');
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const zlib = require('zlib');

    if (!fs.existsSync(auroraFilePath)) {
      throw new Error(`Archive file '${auroraFilePath}' not found.`);
    }

    const compressed = fs.readFileSync(auroraFilePath);
    const decompressed = zlib.gunzipSync(compressed).toString('utf-8');
    const parsed = JSON.parse(decompressed);

    return {
      manifest: parsed.manifest,
      files: parsed.files,
    };
  }
}
