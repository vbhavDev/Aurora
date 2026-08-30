import { IDisposable } from '@aurora/contracts';
import { StateSnapshot } from './StateSnapshot';

/**
 * A callback invoked when a watched key's value changes.
 * Both the new value and previous value are supplied.
 */
export type StateChangeHandler<T = unknown> = (
  newValue: T | undefined,
  prevValue: T | undefined,
  snapshot: StateSnapshot
) => void;

/**
 * Manages the immutable runtime state of the Aurora Kernel.
 *
 * Design decisions:
 * - Holds exactly ONE current StateSnapshot at any time.
 * - Every write operation (set / delete / merge / reset) produces a new
 *   snapshot and atomically swaps it in — no partial state views are possible.
 * - Per-key subscribers are notified synchronously after each swap so that
 *   lifecycle hooks can react to state changes in the same tick.
 * - A global '*' wildcard subscription receives every state change regardless
 *   of which key changed.
 * - Subscriber errors are swallowed to prevent a bad listener from breaking
 *   the state write.
 */
export class StateManager implements IDisposable {
  private _current: StateSnapshot;
  private readonly _listeners = new Map<string, Set<StateChangeHandler<any>>>();
  private _isDisposed = false;

  constructor(initialState: Record<string, unknown> = {}) {
    this._current = new StateSnapshot(initialState);
  }

  // -------------------------------------------------------------------------
  // Read API
  // -------------------------------------------------------------------------

  /**
   * Returns the value at the given key from the current snapshot.
   */
  public get<T = unknown>(key: string): T | undefined {
    return this._current.get<T>(key);
  }

  /**
   * Returns true if the given key exists in the current snapshot.
   */
  public has(key: string): boolean {
    return this._current.has(key);
  }

  /**
   * Returns the current immutable state snapshot.
   */
  public getSnapshot(): StateSnapshot {
    return this._current;
  }

  // -------------------------------------------------------------------------
  // Write API
  // -------------------------------------------------------------------------

  /**
   * Sets a single key in the state.
   * Notifies subscribers for that key (and the '*' wildcard).
   */
  public set<T = unknown>(key: string, value: T): void {
    if (this._isDisposed) return;

    const prev = this._current.get(key);
    this._current = this._current.with(key, value);
    this._notify(key, value, prev);
  }

  /**
   * Removes a key from the state.
   * Notifies subscribers for that key (and the '*' wildcard).
   */
  public delete(key: string): void {
    if (this._isDisposed) return;

    if (!this._current.has(key)) return;

    const prev = this._current.get(key);
    this._current = this._current.without(key);
    this._notify(key, undefined, prev);
  }

  /**
   * Merges multiple key-value pairs into the state in a single atomic swap.
   * Each changed key notifies its subscribers.
   */
  public merge(values: Record<string, unknown>): void {
    if (this._isDisposed) return;

    const changedKeys: Array<{ key: string; newVal: unknown; prevVal: unknown }> = [];

    for (const [key, value] of Object.entries(values)) {
      changedKeys.push({ key, newVal: value, prevVal: this._current.get(key) });
    }

    this._current = this._current.merge(values);

    for (const { key, newVal, prevVal } of changedKeys) {
      this._notify(key, newVal, prevVal);
    }
  }

  /**
   * Resets the entire state to a new set of values.
   * Notifies subscribers for all keys that changed.
   */
  public reset(newState: Record<string, unknown> = {}): void {
    if (this._isDisposed) return;

    const oldSnapshot = this._current;
    this._current = new StateSnapshot(newState);

    const allKeys = new Set([...oldSnapshot.keys(), ...this._current.keys()]);
    for (const key of allKeys) {
      const newVal = this._current.get(key);
      const prevVal = oldSnapshot.get(key);
      if (newVal !== prevVal) {
        this._notify(key, newVal, prevVal);
      }
    }
  }

  // -------------------------------------------------------------------------
  // Subscription API
  // -------------------------------------------------------------------------

  /**
   * Subscribe to changes on a specific key.
   * Use the special key '*' to receive all changes.
   *
   * @returns An unsubscribe function.
   */
  public subscribe<T = unknown>(key: string, handler: StateChangeHandler<T>): () => void {
    if (!this._listeners.has(key)) {
      this._listeners.set(key, new Set());
    }
    this._listeners.get(key)!.add(handler as StateChangeHandler<any>);

    return () => {
      const set = this._listeners.get(key);
      if (set) {
        set.delete(handler as StateChangeHandler<any>);
        if (set.size === 0) {
          this._listeners.delete(key);
        }
      }
    };
  }

  // -------------------------------------------------------------------------
  // Lifecycle
  // -------------------------------------------------------------------------

  /**
   * Disposes the manager, clearing all subscribers.
   * Subsequent writes are silently ignored.
   * Idempotent — safe to call multiple times.
   */
  public dispose(): void {
    if (this._isDisposed) return;
    this._isDisposed = true;
    this._listeners.clear();
  }

  public get isDisposed(): boolean {
    return this._isDisposed;
  }

  // -------------------------------------------------------------------------
  // Private
  // -------------------------------------------------------------------------

  private _notify(key: string, newValue: unknown, prevValue: unknown): void {
    const snapshot = this._current;

    const keyListeners = this._listeners.get(key);
    if (keyListeners) {
      for (const handler of keyListeners) {
        try {
          handler(newValue, prevValue, snapshot);
        } catch {
          // Swallow subscriber errors.
        }
      }
    }

    // Wildcard subscribers receive every change.
    if (key !== '*') {
      const wildcardListeners = this._listeners.get('*');
      if (wildcardListeners) {
        for (const handler of wildcardListeners) {
          try {
            handler(newValue, prevValue, snapshot);
          } catch {
            // Swallow.
          }
        }
      }
    }
  }
}
