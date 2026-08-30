import { parseVersion } from '@aurora/shared';
import { initProject, InitOptions } from './commands/init';
import { lintProject } from './commands/lint';
import { packProject } from './commands/pack';
import { devProject } from './commands/dev';
import { exportDocs } from './commands/docs';

export const packageVersion = '0.1.0';

export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/cli',
    purpose:
      'Command-line execution program aiding creators in scaffolding components, compiling theme tokens, and packaging archives.',
    version: packageVersion,
    versionInfo: parsed,
  };
}

export * from './commands/init';
export * from './commands/lint';
export * from './commands/pack';
export * from './commands/dev';
export * from './commands/docs';

export async function runCLI(args: string[]): Promise<number> {
  const command = args[0];

  if (!command || command === '--help' || command === '-h') {
    console.log(`
Aurora CLI v${packageVersion}

Usage:
  aurora-cli init [component|plugin|theme] --name <name>
  aurora-cli lint [--dir <path>]
  aurora-cli pack --source <dir> --output <file.aurora>
  aurora-cli dev [--dir <path>]
  aurora-cli docs [--vault <path>] [--out <path>]
`);
    return 0;
  }

  if (command === 'init') {
    const typeArg = (args[1] || 'component') as InitOptions['type'];
    let name = 'my-aurora-extension';
    const nameIdx = args.indexOf('--name');
    if (nameIdx !== -1 && args[nameIdx + 1]) {
      name = args[nameIdx + 1];
    }
    const createdDir = initProject({ type: typeArg, name });
    console.log(`Scaffolded ${typeArg} project '${name}' in '${createdDir}'.`);
    return 0;
  }

  if (command === 'lint') {
    let dir = process.cwd();
    const dirIdx = args.indexOf('--dir');
    if (dirIdx !== -1 && args[dirIdx + 1]) {
      dir = args[dirIdx + 1];
    }
    const result = lintProject(dir);
    if (result.valid) {
      console.log(`Manifest linting passed successfully.`);
      return 0;
    }
    console.error(`Manifest linting failed:\n- ${result.errors.join('\n- ')}`);
    return 1;
  }

  if (command === 'pack') {
    let sourceDir = process.cwd();
    let outputPath = 'extension.aurora';
    const srcIdx = args.indexOf('--source');
    if (srcIdx !== -1 && args[srcIdx + 1]) {
      sourceDir = args[srcIdx + 1];
    }
    const outIdx = args.indexOf('--output');
    if (outIdx !== -1 && args[outIdx + 1]) {
      outputPath = args[outIdx + 1];
    }
    try {
      await packProject({ sourceDir, outputPath });
      console.log(`Packed extension successfully to '${outputPath}'.`);
      return 0;
    } catch (err) {
      console.error(`Packaging failed: ${(err as Error).message || err}`);
      return 1;
    }
  }

  if (command === 'dev') {
    let dir = process.cwd();
    const dirIdx = args.indexOf('--dir');
    if (dirIdx !== -1 && args[dirIdx + 1]) {
      dir = args[dirIdx + 1];
    }
    try {
      const session = await devProject({ projectDir: dir });
      console.log(`Development server running. Press Ctrl+C to stop.`);
      session.stop();
      return 0;
    } catch (err) {
      console.error(`Development server failed: ${(err as Error).message || err}`);
      return 1;
    }
  }

  if (command === 'docs') {
    let vaultDir: string | undefined;
    let outputDir: string | undefined;
    const vIdx = args.indexOf('--vault');
    if (vIdx !== -1 && args[vIdx + 1]) {
      vaultDir = args[vIdx + 1];
    }
    const oIdx = args.indexOf('--out');
    if (oIdx !== -1 && args[oIdx + 1]) {
      outputDir = args[oIdx + 1];
    }
    const res = exportDocs({ vaultDir, outputDir });
    console.log(`Exported ${res.exportedCount} documentation files to '${res.outputDir}'.`);
    return 0;
  }

  console.error(`Unknown command: ${command}`);
  return 1;
}
