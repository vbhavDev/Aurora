import { describe, it, expect } from 'vitest';
import { DisplayManager } from '../src/core/DisplayManager';
import { IDisplay } from '@aurora/contracts';

describe('DisplayManager', () => {
  it('should initialize fallback display when no displays provided', () => {
    const manager = new DisplayManager([]);
    const displays = manager.getAllDisplays();
    expect(displays.length).toBe(1);
    expect(displays[0].isPrimary).toBe(true);
    expect(displays[0].bounds).toEqual({ x: 0, y: 0, width: 1920, height: 1080 });
  });

  it('should return primary display correctly', () => {
    const displays: IDisplay[] = [
      {
        id: 'secondary',
        bounds: { x: 1920, y: 0, width: 1920, height: 1080 },
        workArea: { x: 1920, y: 0, width: 1920, height: 1080 },
        scaleFactor: 1.0,
        isPrimary: false,
      },
      {
        id: 'primary',
        bounds: { x: 0, y: 0, width: 1920, height: 1080 },
        workArea: { x: 0, y: 30, width: 1920, height: 1050 },
        scaleFactor: 1.5,
        isPrimary: true,
      },
    ];

    const manager = new DisplayManager(displays);
    const primary = manager.getPrimaryDisplay();
    expect(primary.id).toBe('primary');
    expect(primary.scaleFactor).toBe(1.5);
  });

  it('should match display by screen point coordinates', () => {
    const displays: IDisplay[] = [
      {
        id: 'disp_left',
        bounds: { x: 0, y: 0, width: 1920, height: 1080 },
        workArea: { x: 0, y: 0, width: 1920, height: 1080 },
        scaleFactor: 1.0,
        isPrimary: true,
      },
      {
        id: 'disp_right',
        bounds: { x: 1920, y: 0, width: 2560, height: 1440 },
        workArea: { x: 1920, y: 0, width: 2560, height: 1440 },
        scaleFactor: 1.0,
        isPrimary: false,
      },
    ];

    const manager = new DisplayManager(displays);
    const matchedRight = manager.getDisplayMatching({ x: 2000, y: 500 });
    expect(matchedRight.id).toBe('disp_right');

    const matchedLeft = manager.getDisplayMatching({ x: 100, y: 100 });
    expect(matchedLeft.id).toBe('disp_left');
  });

  it('should calculate aggregate multi-display bounding area', () => {
    const displays: IDisplay[] = [
      {
        id: 'disp_1',
        bounds: { x: 0, y: 0, width: 1920, height: 1080 },
        workArea: { x: 0, y: 0, width: 1920, height: 1080 },
        scaleFactor: 1.0,
        isPrimary: true,
      },
      {
        id: 'disp_2',
        bounds: { x: 1920, y: 0, width: 1920, height: 1080 },
        workArea: { x: 1920, y: 0, width: 1920, height: 1080 },
        scaleFactor: 1.0,
        isPrimary: false,
      },
    ];

    const manager = new DisplayManager(displays);
    const aggregate = manager.getAggregateBounds();
    expect(aggregate).toEqual({ x: 0, y: 0, width: 3840, height: 1080 });
  });
});
