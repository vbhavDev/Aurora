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

export class MacOSPlatformWindow extends PlatformWindowBase {
  constructor(options: WindowOptions) {
    super(options);
  }
}

/**
 * macOS platform adapter managing Cocoa / AppKit transparent desktop surfaces.
 */
export class MacOSPlatformAdapter implements IPlatformAdapter {
  public readonly name = 'macOS';

  private _displayManager: DisplayManager;
  private _windows: Map<string, MacOSPlatformWindow> = new Map();
  private _listeners: Set<(event: INativeEvent) => void> = new Set();

  constructor() {
    this._displayManager = new DisplayManager([
      {
        id: 'display_cocoa_0',
        name: 'Built-in Retina Display',
        bounds: { x: 0, y: 0, width: 2560, height: 1600 },
        workArea: { x: 0, y: 25, width: 2560, height: 1500 }, // Menu bar & Dock
        scaleFactor: 2.0, // Retina 2x scale
        isPrimary: true,
        refreshRate: 120, // ProMotion refresh
      },
    ]);
  }

  public async initialize(): Promise<void> {
    // AppKit initialization hooks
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
    const win = new MacOSPlatformWindow(options);
    this._windows.set(win.id, win);

    win.on('close', () => {
      this._windows.delete(win.id);
      this.emitNativeEvent('window:closed', { windowId: win.id });
    });

    return win;
  }

  public getSystemMetrics(): SystemMetrics {
    return {
      cpuUsage: 0.9,
      freeMemoryMB: 6144,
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
