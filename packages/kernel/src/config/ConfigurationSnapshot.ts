// packages/kernel/src/config/ConfigurationSnapshot.ts

import { IConfigurationSnapshot } from '@aurora/contracts/config';
import { ConfigurationNamespace } from '@aurora/contracts/config';

/**
 * Immutable snapshot of configuration values.
 * Internally stores a frozen plain object.
 */
export class ConfigurationSnapshot implements IConfigurationSnapshot {
  private readonly data: Record<string, unknown>;

  constructor(data: Record<string, unknown>) {
    // Deep freeze to enforce immutability
    this.data = ConfigurationSnapshot.deepFreeze({ ...data });
  }

  /** Retrieve a value by fully qualified key. */
  public get<T = unknown>(key: string): T | undefined {
    return this.data[key] as T | undefined;
  }

  /** Check if a key exists. */
  public has(key: string): boolean {
    return Object.prototype.hasOwnProperty.call(this.data, key);
  }

  /** List all fully qualified keys. */
  public *keys(): Iterable<string> {
    for (const k of Object.keys(this.data)) {
      yield k;
    }
  }

  /** Return a snapshot limited to a namespace (e.g., "renderer"). */
  public namespace(ns: string): IConfigurationSnapshot {
    const prefix = ns.endsWith('.') ? ns : `${ns}.`;
    const subset: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(this.data)) {
      if (k.startsWith(prefix)) {
        const subKey = k.slice(prefix.length);
        subset[subKey] = v;
      }
    }
    return new ConfigurationSnapshot(subset);
  }

  /** Convert snapshot to a plain JSON object. */
  public toJSON(): Record<string, unknown> {
    // Return a shallow copy to avoid external mutation
    return { ...this.data } as Record<string, unknown>;
  }

  /** Deep freeze utility – recursively freezes objects and arrays. */
  private static deepFreeze<T>(obj: T): T {
    if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
      Object.freeze(obj);
      for (const value of Object.values(obj as any)) {
        ConfigurationSnapshot.deepFreeze(value);
      }
    }
    return obj;
  }
}
