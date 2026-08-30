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

export class MockPlatformWindow extends PlatformWindowBase {
  public isClosed = false;

  constructor(options: WindowOptions) {
    super(options);
  }

  public override show(): void {
    super.show();
    this.emit('focus');
  }

  public override hide(): void {
    super.hide();
    this.emit('blur');
  }

  public override close(): void {
    this.isClosed = true;
    super.close();
  }
}

export class MockPlatformAdapter implements IPlatformAdapter {
  public readonly name = 'Mock';

  private _isInitialized = false;
  private _displayManager: DisplayManager;
  private _windows: Map<string, MockPlatformWindow> = new Map();
  private _listeners: Set<(event: INativeEvent) => void> = new Set();

  constructor(initialDisplays?: IDisplay[]) {
    this._displayManager = new DisplayManager(initialDisplays);
  }

  public async initialize(): Promise<void> {
    this._isInitialized = true;
  }

  public async shutdown(): Promise<void> {
    for (const win of this._windows.values()) {
      win.close();
    }
    this._windows.clear();
    this._listeners.clear();
    this._isInitialized = false;
  }

  public get isInitialized(): boolean {
    return this._isInitialized;
  }

  public getDisplays(): IDisplay[] {
    return this._displayManager.getAllDisplays();
  }

  public getPrimaryDisplay(): IDisplay {
    return this._displayManager.getPrimaryDisplay();
  }

  public setDisplays(displays: IDisplay[]): void {
    this._displayManager.updateDisplays(displays);
    this.triggerNativeEvent('display:metrics_changed', {
      displays: this.getDisplays(),
    });
  }

  public createWindow(options: WindowOptions): IPlatformWindow {
    const win = new MockPlatformWindow(options);
    this._windows.set(win.id, win);

    win.on('close', () => {
      this._windows.delete(win.id);
      this.triggerNativeEvent('window:closed', { windowId: win.id });
    });

    win.on('resize', (payload) => {
      this.triggerNativeEvent('window:resized', { windowId: win.id, ...payload });
    });

    win.on('move', (payload) => {
      this.triggerNativeEvent('window:moved', { windowId: win.id, ...payload });
    });

    return win;
  }

  public getCreatedWindows(): MockPlatformWindow[] {
    return Array.from(this._windows.values());
  }

  public getSystemMetrics(): SystemMetrics {
    return {
      cpuUsage: 2.5,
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

  public triggerNativeEvent(type: NativeEventType, payload: any): void {
    const event: INativeEvent = {
      type,
      timestamp: Date.now(),
      payload,
    };
    for (const listener of this._listeners) {
      try {
        listener(event);
      } catch {
        // Suppress listener failure in mock trigger
      }
    }
  }
}
