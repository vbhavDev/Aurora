import { IDisplay, DisplayBounds } from '@aurora/contracts';

/**
 * Manages monitor detection, coordinate bounding rect calculations, and multi-display queries.
 */
export class DisplayManager {
  private _displays: Map<string, IDisplay> = new Map();

  constructor(initialDisplays: IDisplay[] = []) {
    this.updateDisplays(initialDisplays);
  }

  public updateDisplays(displays: IDisplay[]): void {
    this._displays.clear();
    for (const display of displays) {
      this._displays.set(display.id, display);
    }

    // Ensure at least one fallback display exists if none were provided
    if (this._displays.size === 0) {
      const fallback: IDisplay = {
        id: 'display_primary_fallback',
        name: 'Primary Desktop Monitor',
        bounds: { x: 0, y: 0, width: 1920, height: 1080 },
        workArea: { x: 0, y: 0, width: 1920, height: 1040 },
        scaleFactor: 1.0,
        isPrimary: true,
        refreshRate: 60,
      };
      this._displays.set(fallback.id, fallback);
    }
  }

  public getAllDisplays(): IDisplay[] {
    return Array.from(this._displays.values());
  }

  public getPrimaryDisplay(): IDisplay {
    const primary = Array.from(this._displays.values()).find((d) => d.isPrimary);
    if (primary) {
      return primary;
    }
    // Fallback to first display
    return this.getAllDisplays()[0];
  }

  public getDisplayById(id: string): IDisplay | undefined {
    return this._displays.get(id);
  }

  /**
   * Find display matching target screen coordinates (x, y).
   */
  public getDisplayMatching(point: { x: number; y: number }): IDisplay {
    for (const display of this._displays.values()) {
      const { x, y, width, height } = display.bounds;
      if (point.x >= x && point.x < x + width && point.y >= y && point.y < y + height) {
        return display;
      }
    }
    return this.getPrimaryDisplay();
  }

  /**
   * Calculates the combined bounding box surrounding all connected monitors.
   */
  public getAggregateBounds(): DisplayBounds {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const display of this._displays.values()) {
      const { x, y, width, height } = display.bounds;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x + width > maxX) maxX = x + width;
      if (y + height > maxY) maxY = y + height;
    }

    return {
      x: minX === Infinity ? 0 : minX,
      y: minY === Infinity ? 0 : minY,
      width: maxX === -Infinity ? 1920 : maxX - minX,
      height: maxY === -Infinity ? 1080 : maxY - minY,
    };
  }
}
