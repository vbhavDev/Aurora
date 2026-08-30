import { PackageBundler } from '@aurora/sdk';

export interface PackOptions {
  sourceDir: string;
  outputPath: string;
}

export async function packProject(options: PackOptions): Promise<boolean> {
  return await PackageBundler.bundle({
    sourceDir: options.sourceDir,
    outputPath: options.outputPath,
  });
}
