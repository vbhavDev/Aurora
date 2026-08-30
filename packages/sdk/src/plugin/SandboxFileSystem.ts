import * as path from 'path';

export class SandboxFileSystem {
  private allowedRootDir: string;

  constructor(allowedRootDir: string) {
    this.allowedRootDir = path.resolve(allowedRootDir);
  }

  public resolvePath(relativePath: string): string {
    const resolved = path.resolve(this.allowedRootDir, relativePath);
    if (!resolved.startsWith(this.allowedRootDir)) {
      throw new Error(
        `Access denied: Path '${relativePath}' escapes designated plugin sandbox storage directory.`
      );
    }
    return resolved;
  }

  public getAllowedRoot(): string {
    return this.allowedRootDir;
  }
}
