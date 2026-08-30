export class SandboxFileSystem {
  private allowedRootDir: string;

  constructor(allowedRootDir: string) {
    let resolved = allowedRootDir;
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const pathModule = require('path');
      if (pathModule && pathModule.resolve) {
        resolved = pathModule.resolve(allowedRootDir);
      }
    } catch {
      // Fallback in browser
    }
    this.allowedRootDir = resolved;
  }

  public resolvePath(relativePath: string): string {
    let resolved = `${this.allowedRootDir}/${relativePath}`;
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const pathModule = require('path');
      if (pathModule && pathModule.resolve) {
        resolved = pathModule.resolve(this.allowedRootDir, relativePath);
      }
    } catch {
      // Fallback in browser
    }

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
