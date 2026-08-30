import { describe, it, expect, beforeEach } from 'vitest';
import { LauncherComponent } from '../src/index';

describe('LauncherComponent', () => {
  let launcher: LauncherComponent;

  beforeEach(() => {
    launcher = new LauncherComponent(LauncherComponent.MANIFEST);
    launcher.registerApp({
      id: 'vscode',
      name: 'Visual Studio Code',
      category: 'development',
      command: 'code',
    });
    launcher.registerApp({
      id: 'firefox',
      name: 'Firefox Web Browser',
      category: 'internet',
      command: 'firefox',
    });
  });

  it('should filter indexed apps based on search query', () => {
    const codeResults = launcher.searchApps('Code');
    expect(codeResults.length).toBe(1);
    expect(codeResults[0].id).toBe('vscode');

    const devResults = launcher.searchApps('development');
    expect(devResults.length).toBe(1);

    expect(launcher.launch('vscode')).toBe(true);
    expect(launcher.launch('unknown')).toBe(false);
  });
});
