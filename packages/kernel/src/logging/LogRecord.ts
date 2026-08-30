import { LogLevel } from './LogLevel';

/**
 * A structured, immutable log record emitted by KernelLogger.
 * Transports receive this object and format it however they need.
 */
export interface LogRecord {
  /** ISO-8601 timestamp of when the record was created. */
  readonly timestamp: string;
  /** Epoch ms — faster for numeric comparisons and sorting. */
  readonly timestampMs: number;
  /** Severity level. */
  readonly level: LogLevel;
  /** Human-readable level name (DEBUG, INFO, WARN, ERROR). */
  readonly levelName: string;
  /** The logger's namespace / source context. */
  readonly namespace: string;
  /** The formatted message string. */
  readonly message: string;
  /** Optional additional positional arguments passed by the caller. */
  readonly args: ReadonlyArray<unknown>;
}
