import { IPlatformWindow, WindowOptions, WindowEvent, DisplayBounds } from '@aurora/contracts';

/**
 * Base platform window class managing geometry, state flags, and event registration hooks.
 */
export abstract class PlatformWindowBase implements IPlatformWindow {
  public readonly id: string;
  public readonly title: string;

  protected _isVisible = false;
  protected _isFocused = false;
  protected _isAlwaysOnBottom = false;
  protected _isAlwaysOnTop = false;

  protected _bounds: DisplayBounds;
  protected _listeners: Map<WindowEvent, Set<(...args: any[]) => void>> = new Map();

  constructor(options: WindowOptions) {
    this.id = options.id || `win_${Math.random().toString(36).substring(2, 9)}`;
    this.title = options.title || 'Aurora Desktop Window';
    this._bounds = {
      x: options.x ?? 0,
      y: options.y ?? 0,
      width: options.width,
      height: options.height,
    };
    this._isAlwaysOnBottom = options.desktopLevel ?? false;
    this._isAlwaysOnTop = options.alwaysOnTop ?? false;
  }

  public get isVisible(): boolean {
    return this._isVisible;
  }

  public get isFocused(): boolean {
    return this._isFocused;
  }

  public getBounds(): DisplayBounds {
    return { ...this._bounds };
  }

  public setBounds(bounds: Partial<DisplayBounds>): void {
    if (bounds.x !== undefined) this._bounds.x = bounds.x;
    if (bounds.y !== undefined) this._bounds.y = bounds.y;
    if (bounds.width !== undefined) this._bounds.width = bounds.width;
    if (bounds.height !== undefined) this._bounds.height = bounds.height;
    this.emit('move', { x: this._bounds.x, y: this._bounds.y });
    this.emit('resize', { width: this._bounds.width, height: this._bounds.height });
  }

  public show(): void {
    if (!this._isVisible) {
      this._isVisible = true;
    }
  }

  public hide(): void {
    if (this._isVisible) {
      this._isVisible = false;
    }
  }

  public focus(): void {
    if (!this._isFocused) {
      this._isFocused = true;
      this.emit('focus');
    }
  }

  public blur(): void {
    if (this._isFocused) {
      this._isFocused = false;
      this.emit('blur');
    }
  }

  public resize(width: number, height: number): void {
    this._bounds.width = width;
    this._bounds.height = height;
    this.emit('resize', { width, height });
  }

  public move(x: number, y: number): void {
    this._bounds.x = x;
    this._bounds.y = y;
    this.emit('move', { x, y });
  }

  public setAlwaysOnBottom(alwaysOnBottom: boolean): void {
    this._isAlwaysOnBottom = alwaysOnBottom;
  }

  public setAlwaysOnTop(alwaysOnTop: boolean): void {
    this._isAlwaysOnTop = alwaysOnTop;
  }

  public close(): void {
    this.emit('close');
    this.destroy();
  }

  public destroy(): void {
    this._isVisible = false;
    this._isFocused = false;
    this._listeners.clear();
  }

  public on(event: WindowEvent, listener: (...args: any[]) => void): () => void {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    const set = this._listeners.get(event)!;
    set.add(listener);

    return () => {
      set.delete(listener);
    };
  }

  protected emit(event: WindowEvent, ...args: any[]): void {
    const set = this._listeners.get(event);
    if (set) {
      for (const listener of set) {
        try {
          listener(...args);
        } catch {
          // Prevent listener errors from breaking window operations
        }
      }
    }
  }
}
