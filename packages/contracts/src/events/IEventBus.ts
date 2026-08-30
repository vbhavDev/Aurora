/**
 * A typed map where keys are event names and values are the payload type for that event.
 * Consumers define their own event maps and pass them as the generic parameter.
 *
 * @example
 * interface MyEvents extends EventMap {
 *   'user:login': { userId: string };
 *   'system:ready': void;
 * }
 */
export interface EventMap {
  [event: string]: any;
}

/**
 * A function that handles a dispatched event.
 */
export type EventHandler<T = any> = (data: T) => void;

/**
 * Unsubscribes the handler from the event. Safe to call multiple times.
 */
export type Unsubscribe = () => void;

/**
 * Typed, high-performance, synchronous event bus.
 *
 * TMap constrains which events can be published and subscribed.
 * Use the untyped overload (string + any) when the event map is not known at compile time.
 */
export interface IEventBus<TMap extends EventMap = EventMap> {
  /**
   * Publish an event to all registered subscribers synchronously.
   * Subscribers are invoked in registration order.
   * A subscriber that throws does NOT stop subsequent subscribers from being called.
   *
   * @param topic - The event name.
   * @param data  - The event payload.
   */
  publish<K extends keyof TMap>(topic: K, data: TMap[K]): void;

  /**
   * Subscribe to an event.
   * Returns an unsubscribe function — call it to stop receiving events.
   * Registering the same handler twice for the same topic is a no-op (deduplication).
   *
   * @param topic   - The event name.
   * @param handler - The callback to invoke when the event fires.
   */
  subscribe<K extends keyof TMap>(topic: K, handler: EventHandler<TMap[K]>): Unsubscribe;

  /**
   * Remove a specific handler from a topic.
   * Safe to call even if the handler was never registered.
   */
  unsubscribe<K extends keyof TMap>(topic: K, handler: EventHandler<TMap[K]>): void;

  /**
   * Returns the number of subscribers for the given topic.
   */
  subscriberCount(topic: keyof TMap): number;

  /**
   * Removes all subscribers for a given topic, or all subscribers globally when no topic is provided.
   */
  clear(topic?: keyof TMap): void;
}
