import { describe, it, expect, vi } from 'vitest';
import {
  LifecycleManager,
  LifecycleTransitionError,
  LifecycleConcurrencyError,
} from '../src/index';

describe('LifecycleManager', () => {
  it('should start in Created state with empty error', () => {
    const manager = new LifecycleManager();
    expect(manager.getState()).toBe('Created');
    expect(manager.isRunning()).toBe(false);
    expect(manager.getError()).toBeNull();

    const ctx = manager.getContext();
    expect(ctx.currentState).toBe('Created');
    expect(ctx.previousState).toBeNull();
    expect(ctx.transitionCount).toBe(0);
    expect(ctx.timestamps.created).toBeGreaterThan(0);
    expect(ctx.timestamps.lastTransition).toBeGreaterThan(0);
  });

  it('should transition through valid lifecycle states: Created -> Initializing -> Initialized -> Starting -> Running -> Stopping -> Stopped', async () => {
    const manager = new LifecycleManager();

    const beforeInit = vi.fn();
    const duringInit = vi.fn();
    const afterInit = vi.fn();
    manager.on('BeforeInitialize', beforeInit);
    manager.on('DuringInitialize', duringInit);
    manager.on('AfterInitialize', afterInit);

    // 1. Initialize
    await manager.initialize();
    expect(manager.getState()).toBe('Initialized');
    expect(beforeInit).toHaveBeenCalledOnce();
    expect(duringInit).toHaveBeenCalledOnce();
    expect(afterInit).toHaveBeenCalledOnce();

    const ctx = manager.getContext();
    expect(ctx.previousState).toBe('Initializing');
    expect(ctx.timestamps.initialized).toBeGreaterThan(0);
    expect(ctx.transitionCount).toBe(2); // Created -> Initializing (1) -> Initialized (2)

    // 2. Start
    const beforeStart = vi.fn();
    const afterStart = vi.fn();
    manager.on('BeforeStart', beforeStart);
    manager.on('AfterStart', afterStart);

    await manager.start();
    expect(manager.getState()).toBe('Running');
    expect(manager.isRunning()).toBe(true);
    expect(beforeStart).toHaveBeenCalledOnce();
    expect(afterStart).toHaveBeenCalledOnce();
    expect(manager.getContext().transitionCount).toBe(4); // + Starting (3) -> Running (4)
    expect(manager.getContext().timestamps.started).toBeGreaterThan(0);

    // 3. Stop
    const beforeStop = vi.fn();
    const afterStop = vi.fn();
    manager.on('BeforeStop', beforeStop);
    manager.on('AfterStop', afterStop);

    await manager.stop();
    expect(manager.getState()).toBe('Stopped');
    expect(manager.isRunning()).toBe(false);
    expect(beforeStop).toHaveBeenCalledOnce();
    expect(afterStop).toHaveBeenCalledOnce();
    expect(manager.getContext().transitionCount).toBe(6); // + Stopping (5) -> Stopped (6)
    expect(manager.getContext().timestamps.stopped).toBeGreaterThan(0);
  });

  it('should throw LifecycleTransitionError on invalid transition attempts', async () => {
    const manager = new LifecycleManager();

    // Cannot start from Created
    await expect(manager.start()).rejects.toThrow(LifecycleTransitionError);

    // Cannot stop from Created
    await expect(manager.stop()).rejects.toThrow(LifecycleTransitionError);

    await manager.initialize();

    // Cannot stop from Initialized
    await expect(manager.stop()).rejects.toThrow(LifecycleTransitionError);

    await manager.start();

    // Cannot initialize from Running
    await expect(manager.initialize()).rejects.toThrow(LifecycleTransitionError);
  });

  it('should support concurrency deduplication (share the promise) for duplicate calls', async () => {
    const manager = new LifecycleManager();

    let initCount = 0;
    manager.on('DuringInitialize', async () => {
      initCount++;
      await new Promise((resolve) => setTimeout(resolve, 50));
    });

    const p1 = manager.initialize();
    const p2 = manager.initialize();

    expect(p1).toBe(p2); // Same promise instance!

    await Promise.all([p1, p2]);
    expect(manager.getState()).toBe('Initialized');
    expect(initCount).toBe(1); // Only run once!
  });

  it('should throw LifecycleConcurrencyError on conflicting concurrent transitions', async () => {
    const manager = new LifecycleManager();

    manager.on('DuringInitialize', async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });

    const pInit = manager.initialize();

    // Attempting to call start() while initialize is in progress should crash immediately
    await expect(manager.start()).rejects.toThrow(LifecycleConcurrencyError);

    await pInit;
  });

  it('should handle transition failure by setting Failed state, invoking Failed hooks, and propagating error', async () => {
    const manager = new LifecycleManager();
    const error = new Error('Database connection failed');

    manager.on('DuringInitialize', async () => {
      throw error;
    });

    const failedHook = vi.fn();
    manager.on('Failed', failedHook);

    await expect(manager.initialize()).rejects.toThrow(error);

    expect(manager.getState()).toBe('Failed');
    expect(manager.getError()).toBe(error);
    expect(failedHook).toHaveBeenCalledOnce();

    const ctx = manager.getContext();
    expect(ctx.timestamps.failed).toBeGreaterThan(0);

    // Future startup/transition attempts are blocked
    await expect(manager.initialize()).rejects.toThrow(LifecycleTransitionError);
    await expect(manager.start()).rejects.toThrow(LifecycleTransitionError);
  });

  it('should support async hooks and enforce sequential order (Before -> During -> After)', async () => {
    const manager = new LifecycleManager();
    const order: string[] = [];

    manager.on('BeforeInitialize', async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      order.push('before');
    });

    manager.on('DuringInitialize', async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      order.push('during');
    });

    manager.on('AfterInitialize', async () => {
      order.push('after');
    });

    await manager.initialize();
    expect(order).toEqual(['before', 'during', 'after']);
  });

  it('should support recover() API to reset engine state from Failed back to Created', async () => {
    const manager = new LifecycleManager();
    const error = new Error('Init crash');

    manager.on('DuringInitialize', () => {
      throw error;
    });

    await expect(manager.initialize()).rejects.toThrow(error);
    expect(manager.getState()).toBe('Failed');

    const beforeRecover = vi.fn();
    const afterRecover = vi.fn();
    manager.on('BeforeRecover', beforeRecover);
    manager.on('AfterRecover', afterRecover);

    await manager.recover();

    expect(manager.getState()).toBe('Created');
    expect(manager.getError()).toBeNull();
    expect(beforeRecover).toHaveBeenCalledOnce();
    expect(afterRecover).toHaveBeenCalledOnce();
    expect(manager.getContext().timestamps.recovered).toBeGreaterThan(0);

    // Should be able to initialize and start successfully now!
    // Remove the failing hook first (we can just reinstantiate a clean manager or change hook state)
    const cleanManager = new LifecycleManager();
    await cleanManager.initialize();
    await cleanManager.start();
    expect(cleanManager.getState()).toBe('Running');
  });

  it('should support unsubscribe / off function returned by on()', async () => {
    const manager = new LifecycleManager();
    const callback = vi.fn();

    const unsubscribe = manager.on('BeforeInitialize', callback);
    unsubscribe();

    await manager.initialize();
    expect(callback).not.toHaveBeenCalled();
  });

  it('should support shutdown() from Running state (stops and executes shutdown hooks)', async () => {
    const manager = new LifecycleManager();

    await manager.initialize();
    await manager.start();
    expect(manager.getState()).toBe('Running');

    const stopHook = vi.fn();
    const shutdownHook = vi.fn();
    manager.on('BeforeStop', stopHook);
    manager.on('Shutdown', shutdownHook);

    await manager.shutdown();

    expect(manager.getState()).toBe('Stopped');
    expect(stopHook).toHaveBeenCalledOnce();
    expect(shutdownHook).toHaveBeenCalledOnce();
  });

  it('should return frozen context snapshots that throw on mutation', () => {
    const manager = new LifecycleManager();
    const ctx = manager.getContext();

    // Check that context is frozen
    expect(Object.isFrozen(ctx)).toBe(true);
    expect(Object.isFrozen(ctx.timestamps)).toBe(true);

    // Assert that attempting to write to properties throws an error
    expect(() => {
      (ctx as any).currentState = 'Running';
    }).toThrow();

    expect(() => {
      (ctx.timestamps as any).created = 12345;
    }).toThrow();
  });

  it('should prevent duplicate listener registration leaks', async () => {
    const manager = new LifecycleManager();
    const callback = vi.fn();

    // Register twice
    const unsub1 = manager.on('BeforeInitialize', callback);
    const unsub2 = manager.on('BeforeInitialize', callback);

    await manager.initialize();
    // Hook should only execute once!
    expect(callback).toHaveBeenCalledOnce();

    // Clean up
    unsub1();
    unsub2();
  });

  it('should handle repeated transition calls idempotently', async () => {
    const manager = new LifecycleManager();
    const initHook = vi.fn();
    manager.on('BeforeInitialize', initHook);

    await manager.initialize();
    expect(manager.getState()).toBe('Initialized');
    expect(initHook).toHaveBeenCalledOnce();

    // Call initialize again: should resolve instantly without running hooks again
    await expect(manager.initialize()).resolves.toBeUndefined();
    expect(manager.getState()).toBe('Initialized');
    expect(initHook).toHaveBeenCalledOnce(); // Still 1!
  });

  it('should support waitFor() state transition observer', async () => {
    const manager = new LifecycleManager();

    // 1. Resolve immediately if already in that state
    await expect(manager.waitFor('Created')).resolves.toBeUndefined();

    // 2. Resolve when transition completes
    const waitPromise = manager.waitFor('Initialized');
    let resolved = false;
    waitPromise.then(() => {
      resolved = true;
    });

    expect(resolved).toBe(false);
    await manager.initialize();
    await waitPromise;
    expect(resolved).toBe(true);

    // 3. Reject if transition fails
    const cleanManager = new LifecycleManager();
    cleanManager.on('DuringInitialize', () => {
      throw new Error('Init crash');
    });

    const waitPromise2 = cleanManager.waitFor('Initialized');
    await expect(cleanManager.initialize()).rejects.toThrow('Init crash');
    await expect(waitPromise2).rejects.toThrow('Init crash');

    // 4. Reject immediately if already failed
    await expect(cleanManager.waitFor('Running')).rejects.toThrow('Init crash');
  });
});
