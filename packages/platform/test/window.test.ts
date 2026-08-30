import { describe, it, expect, vi } from 'vitest';
import { MockPlatformWindow } from '../src/mock/MockPlatformAdapter';

describe('PlatformWindowBase / MockPlatformWindow', () => {
  it('should initialize with default window options', () => {
    const win = new MockPlatformWindow({
      width: 800,
      height: 600,
    });

    expect(win.id).toBeDefined();
    expect(win.title).toBe('Aurora Desktop Window');
    expect(win.isVisible).toBe(false);
    expect(win.isFocused).toBe(false);
    expect(win.getBounds()).toEqual({ x: 0, y: 0, width: 800, height: 600 });
  });

  it('should handle visibility and focus state transitions', () => {
    const win = new MockPlatformWindow({ width: 1024, height: 768 });
    const focusSpy = vi.fn();
    const blurSpy = vi.fn();

    win.on('focus', focusSpy);
    win.on('blur', blurSpy);

    win.show();
    expect(win.isVisible).toBe(true);
    expect(focusSpy).toHaveBeenCalledTimes(1);

    win.hide();
    expect(win.isVisible).toBe(false);
    expect(blurSpy).toHaveBeenCalledTimes(1);
  });

  it('should move and resize window geometry', () => {
    const win = new MockPlatformWindow({ width: 500, height: 500 });
    const resizeSpy = vi.fn();
    const moveSpy = vi.fn();

    win.on('resize', resizeSpy);
    win.on('move', moveSpy);

    win.resize(1280, 720);
    expect(win.getBounds().width).toBe(1280);
    expect(win.getBounds().height).toBe(720);
    expect(resizeSpy).toHaveBeenCalledWith({ width: 1280, height: 720 });

    win.move(100, 200);
    expect(win.getBounds().x).toBe(100);
    expect(win.getBounds().y).toBe(200);
    expect(moveSpy).toHaveBeenCalledWith({ x: 100, y: 200 });
  });

  it('should support close lifecycle and event emission', () => {
    const win = new MockPlatformWindow({ width: 400, height: 300 });
    const closeSpy = vi.fn();

    win.on('close', closeSpy);
    win.close();

    expect(win.isClosed).toBe(true);
    expect(closeSpy).toHaveBeenCalledTimes(1);
  });
});
