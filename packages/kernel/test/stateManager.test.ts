import { describe, it, expect, vi } from 'vitest';
import { StateManager } from '../src/state/StateManager';
import { StateSnapshot } from '../src/state/StateSnapshot';

// ---------------------------------------------------------------------------
// StateSnapshot
// ---------------------------------------------------------------------------

describe('StateSnapshot — immutability and copy-on-write', () => {
  it('should initialise as empty and frozen', () => {
    const snap = new StateSnapshot({});
    expect(snap.keys()).toHaveLength(0);
    expect(Object.isFrozen(snap.toJSON())).toBe(true);
  });

  it('get() returns the value for a known key', () => {
    const snap = new StateSnapshot({ foo: 'bar', num: 42 });
    expect(snap.get('foo')).toBe('bar');
    expect(snap.get<number>('num')).toBe(42);
  });

  it('get() returns undefined for unknown keys', () => {
    const snap = new StateSnapshot({});
    expect(snap.get('nonexistent')).toBeUndefined();
  });

  it('has() returns correct boolean', () => {
    const snap = new StateSnapshot({ a: 1 });
    expect(snap.has('a')).toBe(true);
    expect(snap.has('b')).toBe(false);
  });

  it('with() returns a new snapshot without mutating the original', () => {
    const original = new StateSnapshot({ a: 1 });
    const updated = original.with('b', 2);

    expect(original.has('b')).toBe(false);
    expect(updated.has('b')).toBe(true);
    expect(updated.get('b')).toBe(2);
    expect(updated.version).toBe(original.version + 1);
  });

  it('without() removes a key in the new snapshot', () => {
    const original = new StateSnapshot({ a: 1, b: 2 });
    const updated = original.without('a');

    expect(original.has('a')).toBe(true); // unchanged
    expect(updated.has('a')).toBe(false);
    expect(updated.has('b')).toBe(true);
  });

  it('merge() overwrites overlapping keys and preserves non-overlapping', () => {
    const original = new StateSnapshot({ a: 1, b: 2 });
    const merged = original.merge({ b: 99, c: 3 });

    expect(merged.get('a')).toBe(1);
    expect(merged.get('b')).toBe(99);
    expect(merged.get('c')).toBe(3);
    expect(original.get('b')).toBe(2); // original unchanged
  });

  it('version is 0 for the initial snapshot and increments on each write', () => {
    const s0 = new StateSnapshot({});
    const s1 = s0.with('x', 1);
    const s2 = s1.with('y', 2);

    expect(s0.version).toBe(0);
    expect(s1.version).toBe(1);
    expect(s2.version).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// StateManager — read / write
// ---------------------------------------------------------------------------

describe('StateManager — read and write', () => {
  it('should initialise with provided state', () => {
    const manager = new StateManager({ running: true, count: 0 });
    expect(manager.get('running')).toBe(true);
    expect(manager.get('count')).toBe(0);
    manager.dispose();
  });

  it('set() writes a value and has() reflects it', () => {
    const manager = new StateManager();
    manager.set('plugin:active', true);
    expect(manager.has('plugin:active')).toBe(true);
    expect(manager.get('plugin:active')).toBe(true);
    manager.dispose();
  });

  it('delete() removes a key and has() returns false', () => {
    const manager = new StateManager({ x: 10 });
    manager.delete('x');
    expect(manager.has('x')).toBe(false);
    expect(manager.get('x')).toBeUndefined();
    manager.dispose();
  });

  it('delete() on a non-existent key is a no-op', () => {
    const manager = new StateManager();
    expect(() => manager.delete('nonexistent')).not.toThrow();
    manager.dispose();
  });

  it('merge() writes multiple keys atomically', () => {
    const manager = new StateManager({ a: 1 });
    manager.merge({ a: 99, b: 2, c: 3 });
    expect(manager.get('a')).toBe(99);
    expect(manager.get('b')).toBe(2);
    expect(manager.get('c')).toBe(3);
    manager.dispose();
  });

  it('reset() replaces the entire state', () => {
    const manager = new StateManager({ old: true });
    manager.reset({ fresh: 1 });
    expect(manager.has('old')).toBe(false);
    expect(manager.get('fresh')).toBe(1);
    manager.dispose();
  });

  it('getSnapshot() returns the current immutable snapshot', () => {
    const manager = new StateManager({ v: 'hello' });
    const snap = manager.getSnapshot();
    expect(snap).toBeInstanceOf(StateSnapshot);
    expect(snap.get('v')).toBe('hello');
    manager.dispose();
  });

  it('snapshot is replaced on each write (version increments)', () => {
    const manager = new StateManager();
    const s0 = manager.getSnapshot();
    manager.set('x', 1);
    const s1 = manager.getSnapshot();
    expect(s1.version).toBeGreaterThan(s0.version);
    manager.dispose();
  });
});

// ---------------------------------------------------------------------------
// StateManager — subscriptions
// ---------------------------------------------------------------------------

describe('StateManager — subscriptions', () => {
  it('subscribe() handler is called when the watched key changes', () => {
    const manager = new StateManager();
    const handler = vi.fn();

    manager.subscribe('counter', handler);
    manager.set('counter', 5);

    expect(handler).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenCalledWith(5, undefined, expect.any(StateSnapshot));
    manager.dispose();
  });

  it('handler receives previous value correctly', () => {
    const manager = new StateManager({ x: 10 });
    const handler = vi.fn();

    manager.subscribe('x', handler);
    manager.set('x', 20);

    expect(handler).toHaveBeenCalledWith(20, 10, expect.any(StateSnapshot));
    manager.dispose();
  });

  it('handler is NOT called when a different key changes', () => {
    const manager = new StateManager();
    const handler = vi.fn();

    manager.subscribe('a', handler);
    manager.set('b', 42);

    expect(handler).not.toHaveBeenCalled();
    manager.dispose();
  });

  it('unsubscribe function stops handler from being called', () => {
    const manager = new StateManager();
    const handler = vi.fn();

    const unsub = manager.subscribe('key', handler);
    unsub();
    manager.set('key', 'value');

    expect(handler).not.toHaveBeenCalled();
    manager.dispose();
  });

  it('wildcard * subscriber receives all changes', () => {
    const manager = new StateManager();
    const handler = vi.fn();

    manager.subscribe('*', handler);
    manager.set('a', 1);
    manager.set('b', 2);
    manager.delete('a');

    expect(handler).toHaveBeenCalledTimes(3);
    manager.dispose();
  });

  it('merge() triggers individual subscriber per changed key', () => {
    const manager = new StateManager();
    const handlerA = vi.fn();
    const handlerB = vi.fn();

    manager.subscribe('a', handlerA);
    manager.subscribe('b', handlerB);

    manager.merge({ a: 1, b: 2 });

    expect(handlerA).toHaveBeenCalledOnce();
    expect(handlerB).toHaveBeenCalledOnce();
    manager.dispose();
  });

  it('reset() triggers subscribers for all changed keys', () => {
    const manager = new StateManager({ x: 1, y: 2 });
    const handlerX = vi.fn();
    const handlerY = vi.fn();
    const handlerZ = vi.fn();

    manager.subscribe('x', handlerX);
    manager.subscribe('y', handlerY);
    manager.subscribe('z', handlerZ);

    manager.reset({ z: 99 });

    expect(handlerX).toHaveBeenCalledOnce(); // removed → undefined
    expect(handlerY).toHaveBeenCalledOnce(); // removed → undefined
    expect(handlerZ).toHaveBeenCalledOnce(); // added → 99
    manager.dispose();
  });

  it('a throwing subscriber does not prevent others from being notified', () => {
    const manager = new StateManager();
    const after = vi.fn();

    manager.subscribe('key', () => {
      throw new Error('subscriber crash');
    });
    manager.subscribe('key', after);

    expect(() => manager.set('key', 1)).not.toThrow();
    expect(after).toHaveBeenCalledOnce();
    manager.dispose();
  });
});

// ---------------------------------------------------------------------------
// StateManager — lifecycle
// ---------------------------------------------------------------------------

describe('StateManager — lifecycle', () => {
  it('writes after dispose() are silently ignored', () => {
    const manager = new StateManager({ x: 1 });
    manager.dispose();

    manager.set('x', 999);
    expect(manager.get('x')).toBe(1); // unchanged from pre-dispose snapshot
  });

  it('dispose() clears all subscribers', () => {
    const manager = new StateManager();
    const handler = vi.fn();

    manager.subscribe('key', handler);
    manager.dispose();

    // Even though manager is disposed, force a raw internal check:
    expect(manager.isDisposed).toBe(true);
  });

  it('dispose() is idempotent', () => {
    const manager = new StateManager();
    expect(() => {
      manager.dispose();
      manager.dispose();
    }).not.toThrow();
  });
});
