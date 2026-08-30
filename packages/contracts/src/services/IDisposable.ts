/**
 * Represents a resource or service that can be disposed of synchronously.
 */
export interface IDisposable {
  /**
   * Performs synchronous cleanup and releases resources.
   */
  dispose(): void;
}

/**
 * Represents a resource or service that can be disposed of asynchronously.
 */
export interface IAsyncDisposable {
  /**
   * Performs asynchronous cleanup and releases resources.
   */
  dispose(): Promise<void>;
}
