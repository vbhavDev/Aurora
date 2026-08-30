/**
 * Severity levels in ascending order of importance.
 * A logger configured at a given level will emit records at that level and above.
 */
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  /** Silent — suppresses all output. Useful in tests. */
  SILENT = 4,
}
