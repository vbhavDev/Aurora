import * as fs from 'fs';
import * as path from 'path';

export interface DocExportOptions {
  vaultDir: string;
  outputDir: string;
}

export interface DocExportResult {
  exportedCount: number;
  outputDir: string;
  files: string[];
}

export function exportDocs(options?: Partial<DocExportOptions>): DocExportResult {
  const rootDir = process.cwd();
  const vaultDir = options?.vaultDir || path.join(rootDir, 'vault');
  const outputDir = options?.outputDir || path.join(rootDir, 'docs', 'portal');

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const exportedFiles: string[] = [];

  function processDirectory(currentDir: string, relativeSubDir: string = '') {
    if (!fs.existsSync(currentDir)) return;
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue; // skip .obsidian, .trash

      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        processDirectory(fullPath, path.join(relativeSubDir, entry.name));
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        const rawContent = fs.readFileSync(fullPath, 'utf-8');
        // Clean Obsidian wikilinks [[Link]] -> [Link](Link.md)
        const cleanedContent = rawContent.replace(/\[\[([^\]]+)\]\]/g, '[$1]($1.md)');

        const targetSubDir = path.join(outputDir, relativeSubDir);
        if (!fs.existsSync(targetSubDir)) {
          fs.mkdirSync(targetSubDir, { recursive: true });
        }

        const targetFilePath = path.join(targetSubDir, entry.name);
        fs.writeFileSync(targetFilePath, cleanedContent, 'utf-8');
        exportedFiles.push(path.relative(outputDir, targetFilePath));
      }
    }
  }

  processDirectory(vaultDir);

  return {
    exportedCount: exportedFiles.length,
    outputDir,
    files: exportedFiles,
  };
}
