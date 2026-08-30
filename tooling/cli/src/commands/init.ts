import * as fs from 'fs';
import * as path from 'path';

export interface InitOptions {
  type: 'component' | 'plugin' | 'theme';
  name: string;
  targetDir?: string;
}

export function initProject(options: InitOptions): string {
  const sanitizeName = options.name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/^-+|-+$/g, '');
  const projectDir = options.targetDir || path.join(process.cwd(), sanitizeName);

  if (!fs.existsSync(projectDir)) {
    fs.mkdirSync(projectDir, { recursive: true });
  }

  let manifestContent: unknown;

  if (options.type === 'component') {
    manifestContent = {
      id: `com.aurora.${sanitizeName}`,
      name: options.name,
      version: '1.0.0',
      type: 'component',
      permissions: ['storage:read'],
      entry: 'dist/index.js',
      dimensions: {
        minWidth: 200,
        minHeight: 150,
        defaultWidth: 400,
        defaultHeight: 300,
      },
    };
  } else if (options.type === 'plugin') {
    manifestContent = {
      id: `com.aurora.plugin.${sanitizeName}`,
      name: options.name,
      version: '1.0.0',
      type: 'plugin',
      permissions: ['system:metrics'],
      entry: 'dist/index.js',
      backgroundWorker: true,
    };
  } else {
    manifestContent = {
      id: `com.aurora.theme.${sanitizeName}`,
      name: options.name,
      version: '1.0.0',
      type: 'theme',
      mode: 'dark',
      permissions: [],
      tokens: {
        colors: {
          primary: '#3b82f6',
          background: '#0f172a',
        },
      },
    };
  }

  fs.writeFileSync(
    path.join(projectDir, 'manifest.json'),
    JSON.stringify(manifestContent, null, 2)
  );

  const srcDir = path.join(projectDir, 'src');
  fs.mkdirSync(srcDir, { recursive: true });
  fs.writeFileSync(
    path.join(srcDir, 'index.ts'),
    `// Aurora ${options.type} entrypoint\nexport function main() {\n  console.log("Initialized ${options.name}");\n}\n`
  );

  return projectDir;
}
