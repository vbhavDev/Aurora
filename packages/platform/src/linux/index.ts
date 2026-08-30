import {
  IDisplay,
  IPlatformWindow,
  WindowOptions,
  INativeEvent,
  NativeEventType,
} from '@aurora/contracts';
import { IPlatformAdapter, SystemMetrics } from '../core/IPlatformAdapter';
import { PlatformWindowBase } from '../core/PlatformWindowBase';
import { DisplayManager } from '../core/DisplayManager';

export class LinuxPlatformWindow extends PlatformWindowBase {
  constructor(options: WindowOptions) {
    super(options);
  }
}

/**
 * Linux platform adapter managing X11 / Wayland desktop window integration.
 */
export class LinuxPlatformAdapter implements IPlatformAdapter {
  public readonly name = 'Linux';

  private _displayManager: DisplayManager;
  private _windows: Map<string, LinuxPlatformWindow> = new Map();
  private _listeners: Set<(event: INativeEvent) => void> = new Set();

  constructor() {
    this._displayManager = new DisplayManager([
      {
        id: 'display_x11_0',
        name: 'X11 Main Display',
        bounds: { x: 0, y: 0, width: 1920, height: 1080 },
        workArea: { x: 0, y: 30, width: 1920, height: 1050 }, // Account for top bar/panel
        scaleFactor: 1.0,
        isPrimary: true,
        refreshRate: 60,
      },
    ]);
  }

  public async initialize(): Promise<void> {
    // Linux environment initialization (e.g. X11 connection or Wayland socket check)
  }

  public async shutdown(): Promise<void> {
    for (const win of this._windows.values()) {
      win.close();
    }
    this._windows.clear();
    this._listeners.clear();
  }

  public getDisplays(): IDisplay[] {
    return this._displayManager.getAllDisplays();
  }

  public getPrimaryDisplay(): IDisplay {
    return this._displayManager.getPrimaryDisplay();
  }

  public createWindow(options: WindowOptions): IPlatformWindow {
    const win = new LinuxPlatformWindow(options);
    this._windows.set(win.id, win);

    win.on('close', () => {
      this._windows.delete(win.id);
      this.emitNativeEvent('window:closed', { windowId: win.id });
    });

    return win;
  }

  public getSystemMetrics(): SystemMetrics {
    return {
      cpuUsage: 1.2,
      freeMemoryMB: 4096,
      totalMemoryMB: 16384,
    };
  }

  public onNativeEvent(listener: (event: INativeEvent) => void): () => void {
    this._listeners.add(listener);
    return () => {
      this._listeners.delete(listener);
    };
  }

  protected emitNativeEvent(type: NativeEventType, payload: any): void {
    const event: INativeEvent = {
      type,
      timestamp: Date.now(),
      payload,
    };
    for (const listener of this._listeners) {
      try {
        listener(event);
      } catch {
        // Ignore listener error
      }
    }
  }
}
