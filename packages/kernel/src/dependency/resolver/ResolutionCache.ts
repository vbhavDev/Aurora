/**
 * Manages runtime caches by separating fully constructed instances from active resolution promises.
 * Ensures thread-safe/concurrency-safe async singleton resolution.
 */
export class ResolutionCache {
  private readonly _instances = new Map<any, any>();
  private readonly _pending = new Map<any, Promise<any>>();

  /**
   * Checks if a fully constructed instance is cached for the given token.
   */
  public hasInstance(token: any): boolean {
    return this._instances.has(token);
  }

  /**
   * Retrieves a cached instance.
   */
  public getInstance<T>(token: any): T | undefined {
    return this._instances.get(token);
  }

  /**
   * Caches a fully constructed service instance.
   */
  public setInstance(token: any, instance: any): void {
    this._instances.set(token, instance);
  }

  /**
   * Checks if there is an in-progress resolution promise for the given token.
   */
  public hasPending(token: any): boolean {
    return this._pending.has(token);
  }

  /**
   * Retrieves the pending resolution promise.
   */
  public getPending<T>(token: any): Promise<T> | undefined {
    return this._pending.get(token);
  }

  /**
   * Registers a pending resolution promise.
   */
  public setPending<T>(token: any, promise: Promise<T>): void {
    this._pending.set(token, promise);
  }

  /**
   * Removes a pending promise (e.g. after successful execution or immediately upon failure).
   */
  public deletePending(token: any): void {
    this._pending.delete(token);
  }

  /**
   * Clears all caches.
   */
  public clear(): void {
    this._instances.clear();
    this._pending.clear();
  }
}
