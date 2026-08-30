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

export class WindowsPlatformWindow extends PlatformWindowBase {
  constructor(options: WindowOptions) {
    super(options);
  }
}

/**
 * Windows platform adapter managing Win32 window handles and desktop anchoring.
 */
export class WindowsPlatformAdapter implements IPlatformAdapter {
  public readonly name = 'Windows';

  private _displayManager: DisplayManager;
  private _windows: Map<string, WindowsPlatformWindow> = new Map();
  private _listeners: Set<(event: INativeEvent) => void> = new Set();

  constructor() {
    this._displayManager = new DisplayManager([
      {
        id: 'display_win_0',
        name: 'Primary Windows Display',
        bounds: { x: 0, y: 0, width: 1920, height: 1080 },
        workArea: { x: 0, y: 0, width: 1920, height: 1040 }, // Taskbar reserved area
        scaleFactor: 1.25, // Common 125% DPI scale on Windows
        isPrimary: true,
        refreshRate: 60,
      },
    ]);
  }

  public async initialize(): Promise<void> {
    // Win32 initialization hooks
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
    const win = new WindowsPlatformWindow(options);
    this._windows.set(win.id, win);

    win.on('close', () => {
      this._windows.delete(win.id);
      this.emitNativeEvent('window:closed', { windowId: win.id });
    });

    return win;
  }

  public getSystemMetrics(): SystemMetrics {
    return {
      cpuUsage: 1.8,
      freeMemoryMB: 8192,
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
