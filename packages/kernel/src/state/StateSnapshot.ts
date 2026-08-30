/**
 * An immutable, flat-map snapshot of the kernel's runtime state.
 *
 * The snapshot uses copy-on-write semantics: every write produces a new
 * StateSnapshot, leaving the original unchanged. This makes it safe to
 * pass snapshots across async boundaries without worrying about mutation.
 */
export class StateSnapshot {
  private readonly _data: Readonly<Record<string, unknown>>;
  private readonly _version: number;
  private readonly _timestamp: number;

  constructor(data: Record<string, unknown>, version = 0) {
    this._data = Object.freeze({ ...data });
    this._version = version;
    this._timestamp = Date.now();
  }

  /**
   * Returns the value for the given key, or undefined if not found.
   */
  public get<T = unknown>(key: string): T | undefined {
    return this._data[key] as T | undefined;
  }

  /**
   * Returns true if the given key exists in this snapshot.
   */
  public has(key: string): boolean {
    return Object.prototype.hasOwnProperty.call(this._data, key);
  }

  /**
   * Returns a new snapshot with the given key set to value.
   * The original snapshot is unchanged.
   */
  public with(key: string, value: unknown): StateSnapshot {
    return new StateSnapshot({ ...this._data, [key]: value }, this._version + 1);
  }

  /**
   * Returns a new snapshot with the given key removed.
   * The original snapshot is unchanged.
   */
  public without(key: string): StateSnapshot {
    const copy = { ...this._data };
    delete copy[key];
    return new StateSnapshot(copy, this._version + 1);
  }

  /**
   * Returns a new snapshot that is the merge of this snapshot and the given values.
   * Provided values take precedence over existing ones.
   */
  public merge(values: Record<string, unknown>): StateSnapshot {
    return new StateSnapshot({ ...this._data, ...values }, this._version + 1);
  }

  /**
   * Returns all key–value pairs as a plain, shallow-frozen object.
   */
  public toJSON(): Readonly<Record<string, unknown>> {
    return this._data;
  }

  /**
   * Monotonically increasing version counter. Starts at 0 for empty state.
   * Incremented by every write operation.
   */
  public get version(): number {
    return this._version;
  }

  /**
   * Epoch ms timestamp of when this snapshot was created.
   */
  public get timestamp(): number {
    return this._timestamp;
  }

  /**
   * Returns all keys present in this snapshot.
   */
  public keys(): string[] {
    return Object.keys(this._data);
  }
}
