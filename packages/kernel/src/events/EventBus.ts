import { EventMap, EventHandler, IEventBus, Unsubscribe } from '@aurora/contracts';

/**
 * High-performance, synchronous, typed event bus for the Aurora Kernel.
 *
 * Design rationale:
 * - Uses Map<string, Set<Function>> for O(1) topic lookup and O(n) notify where n
 *   is the number of subscribers for that topic (not all subscribers).
 * - Synchronous dispatch: all handlers are called before publish() returns.
 *   This meets the vault requirement of dispatching 100,000 packets in < 100ms
 *   because there is zero async overhead (no microtask scheduling, no Promise allocation).
 * - Subscriber isolation: if one handler throws, remaining handlers are still called.
 *   The error is caught and re-emitted as an 'error' event to keep the bus healthy.
 * - Deduplication: registering the same handler reference twice for the same topic
 *   is a no-op (Set semantics).
 * - No external dependencies — the engine owns its own primitives.
 */
export class EventBus<TMap extends EventMap = EventMap> implements IEventBus<TMap> {
  private readonly _subscribers = new Map<string, Set<EventHandler<any>>>();
  private _isDisposed = false;

  /**
   * Publish an event to all registered subscribers synchronously.
   * Subscribers are called in insertion order.
   * A throwing subscriber does NOT prevent subsequent subscribers from receiving the event.
   */
  public publish<K extends keyof TMap>(topic: K, data: TMap[K]): void {
    if (this._isDisposed) {
      return;
    }

    const key = String(topic);
    const handlers = this._subscribers.get(key);
    if (!handlers || handlers.size === 0) {
      return;
    }

    for (const handler of handlers) {
      try {
        handler(data);
      } catch (err) {
        // Swallow individual handler errors to maintain bus stability.
        // Emit to the error channel if something is listening.
        this._notifyError(key, err);
      }
    }
  }

  /**
   * Subscribe to an event.
   * Registering the same handler reference for the same topic twice is a no-op.
   * Returns an unsubscribe function.
   */
  public subscribe<K extends keyof TMap>(topic: K, handler: EventHandler<TMap[K]>): Unsubscribe {
    if (this._isDisposed) {
      // Return a no-op unsubscribe for callers that may subscribe during teardown.
      return () => {};
    }

    const key = String(topic);
    if (!this._subscribers.has(key)) {
      this._subscribers.set(key, new Set());
    }

    // Set.add() is idempotent — duplicate handler references are silently ignored.
    this._subscribers.get(key)!.add(handler);

    return () => this.unsubscribe(topic, handler);
  }

  /**
   * Remove a specific handler from a topic.
   * Safe to call even if the handler was never registered.
   */
  public unsubscribe<K extends keyof TMap>(topic: K, handler: EventHandler<TMap[K]>): void {
    const key = String(topic);
    const handlers = this._subscribers.get(key);
    if (handlers) {
      handlers.delete(handler);
      // Prune empty sets to prevent unbounded memory growth over long session times.
      if (handlers.size === 0) {
        this._subscribers.delete(key);
      }
    }
  }

  /**
   * Returns the current number of subscribers for the given topic.
   */
  public subscriberCount(topic: keyof TMap): number {
    return this._subscribers.get(String(topic))?.size ?? 0;
  }

  /**
   * Removes all subscribers for the given topic, or ALL subscribers when no topic is provided.
   */
  public clear(topic?: keyof TMap): void {
    if (topic !== undefined) {
      this._subscribers.delete(String(topic));
    } else {
      this._subscribers.clear();
    }
  }

  /**
   * Dispose the event bus, clearing all subscribers and preventing further publishes.
   * Idempotent — safe to call multiple times.
   */
  public dispose(): void {
    if (this._isDisposed) {
      return;
    }
    this._isDisposed = true;
    this._subscribers.clear();
  }

  /**
   * Whether the event bus has been disposed.
   */
  public get isDisposed(): boolean {
    return this._isDisposed;
  }

  /**
   * Internal helper: emit an error to the 'bus:error' channel without triggering recursion.
   */
  private _notifyError(sourceTopic: string, err: unknown): void {
    const errorHandlers = this._subscribers.get('bus:error');
    if (!errorHandlers || errorHandlers.size === 0) {
      return;
    }
    // Direct loop to avoid calling publish() recursively.
    for (const handler of errorHandlers) {
      try {
        handler({ sourceTopic, error: err });
      } catch {
        // Swallow errors from error handlers to avoid infinite recursion.
      }
    }
  }
}
