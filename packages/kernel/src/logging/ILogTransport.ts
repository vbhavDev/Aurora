import { LogRecord } from './LogRecord';

/**
 * A pluggable output sink for log records.
 * Implement this interface to add custom transports (file, UI viewer, remote, etc.)
 * without touching KernelLogger itself.
 */
export interface ILogTransport {
  /**
   * Write a log record to this transport's backing output.
   * Implementations MUST NOT throw — errors must be swallowed internally.
   */
  write(record: LogRecord): void;

  /**
   * Optional disposal hook, called when the logger is disposed.
   * Use to flush buffers, close file handles, etc.
   */
  dispose?(): void | Promise<void>;
}
