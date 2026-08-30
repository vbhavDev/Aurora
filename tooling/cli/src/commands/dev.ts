import * as fs from 'fs';
import * as path from 'path';
import { HotReloadEngine, DevToolsBridge, LogConsole } from '@aurora/devtools';

export interface DevOptions {
  projectDir: string;
  pollIntervalMs?: number;
}

export interface DevServerSession {
  hotReloadEngine: HotReloadEngine;
  devToolsBridge: DevToolsBridge;
  logConsole: LogConsole;
  stop: () => void;
}

export async function devProject(options: DevOptions): Promise<DevServerSession> {
  const projectDir = path.resolve(options.projectDir);
  const manifestPath = path.join(projectDir, 'manifest.json');

  if (!fs.existsSync(manifestPath)) {
    throw new Error(
      `Invalid extension project directory. Missing 'manifest.json' at '${projectDir}'.`
    );
  }

  const rawManifest = fs.readFileSync(manifestPath, 'utf-8');
  const manifest = JSON.parse(rawManifest) as { id?: string; name?: string };
  const extensionId = manifest.id || path.basename(projectDir);

  const hotReloadEngine = new HotReloadEngine(500);
  const devToolsBridge = new DevToolsBridge();
  const logConsole = new LogConsole();

  devToolsBridge.connect();
  logConsole.info(
    'cli-dev',
    `Started local development server for '${extensionId}'. Watching '${projectDir}'...`
  );

  // Hook devtools bridge events to hot reload
  devToolsBridge.onMessage('hotreload', async (msg) => {
    if (msg.action === 'trigger-reload') {
      const payload = msg.payload as {
        assetType: 'css' | 'js' | 'manifest';
        path: string;
        content: string;
      };
      const res = await hotReloadEngine.reloadAsset({
        componentId: extensionId,
        assetType: payload.assetType,
        path: payload.path,
        content: payload.content,
        timestamp: Date.now(),
      });
      logConsole.info(
        'cli-dev',
        `Hot reloaded asset '${payload.path}' in ${res.latencyMs}ms (budget ok: ${res.withinBudget})`
      );
    }
  });

  const stop = () => {
    devToolsBridge.disconnect();
    logConsole.info('cli-dev', `Stopped development server for '${extensionId}'.`);
  };

  return {
    hotReloadEngine,
    devToolsBridge,
    logConsole,
    stop,
  };
}
