// packages/contracts/src/config/IConfigurationSnapshot.ts

/**
 * Read‑only view of configuration values.
 */
export interface IConfigurationSnapshot {
  /** Retrieve a value by fully qualified key. */
  get<T = unknown>(key: string): T | undefined;

  /** Check if a key exists. */
  has(key: string): boolean;

  /** List all fully qualified keys. */
  keys(): Iterable<string>;

  /** Get a snapshot limited to a namespace (e.g., "renderer"). */
  namespace(ns: string): IConfigurationSnapshot;

  /** Convert the snapshot to a plain JSON object. */
  toJSON(): Record<string, unknown>;
}
