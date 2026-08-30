import { describe, it, expect } from 'vitest';
import { SurfaceManager, DesktopSurface } from '../src/core/SurfaceManager';

describe('SurfaceManager', () => {
  it('should register surfaces and sort them in ascending zIndex depth order', () => {
    const manager = new SurfaceManager();

    const overlay = new DesktopSurface('overlay', 10, true);
    const wallpaper = new DesktopSurface('wallpaper', -1, true);
    const windowSurface = new DesktopSurface('window_app', 0, true);

    manager.registerSurface(overlay);
    manager.registerSurface(wallpaper);
    manager.registerSurface(windowSurface);

    const sorted = manager.getSortedVisibleSurfaces();
    expect(sorted.length).toBe(3);
    expect(sorted[0].id).toBe('wallpaper');
    expect(sorted[1].id).toBe('window_app');
    expect(sorted[2].id).toBe('overlay');
  });

  it('should filter out invisible surfaces from rendering pass', () => {
    const manager = new SurfaceManager();

    const visibleSurface = new DesktopSurface('s_visible', 0, true);
    const hiddenSurface = new DesktopSurface('s_hidden', 1, false);

    manager.registerSurface(visibleSurface);
    manager.registerSurface(hiddenSurface);

    const sorted = manager.getSortedVisibleSurfaces();
    expect(sorted.length).toBe(1);
    expect(sorted[0].id).toBe('s_visible');
  });
});
