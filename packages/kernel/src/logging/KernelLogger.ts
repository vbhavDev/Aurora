import { ILogger } from '@aurora/contracts';
import { ILogTransport } from './ILogTransport';
import { LogLevel } from './LogLevel';
import { LogRecord } from './LogRecord';
import { ConsoleTransport } from './ConsoleTransport';

const LEVEL_NAMES: Record<LogLevel, string> = {
  [LogLevel.DEBUG]: 'DEBUG',
  [LogLevel.INFO]: 'INFO',
  [LogLevel.WARN]: 'WARN',
  [LogLevel.ERROR]: 'ERROR',
  [LogLevel.SILENT]: 'SILENT',
};

/**
 * Structured, leveled, transport-pluggable logger for the Aurora Kernel.
 *
 * Design decisions:
 * - Level filtering is done before any string formatting so there is zero
 *   allocation overhead for suppressed log levels.
 * - Transports are called synchronously in registration order; a transport
 *   that throws will not prevent subsequent transports from receiving the record.
 * - The namespace is a dot-separated string (e.g. 'kernel.lifecycle') so that
 *   log viewers can build trees for filtering.
 * - Child loggers share their parent's transport list by reference — a child
 *   cannot outlive or corrupt its parent.
 */
export class KernelLogger implements ILogger {
  private readonly _transports: ILogTransport[];
  private _level: LogLevel;
  private _isDisposed = false;

  /**
   * @param namespace - Source context string shown in every log line.
   * @param level     - Minimum level to emit. Defaults to DEBUG.
   * @param transports - Output sinks. Defaults to a single ConsoleTransport.
   */
  constructor(
    public readonly namespace: string,
    level: LogLevel = LogLevel.DEBUG,
    transports?: ILogTransport[]
  ) {
    this._level = level;
    // Default to a console transport unless the caller explicitly passes an empty array.
    this._transports = transports ?? [new ConsoleTransport()];
  }

  // -------------------------------------------------------------------------
  // ILogger implementation
  // -------------------------------------------------------------------------

  public debug(msg: string, ...args: any[]): void {
    this._emit(LogLevel.DEBUG, msg, args);
  }

  public info(msg: string, ...args: any[]): void {
    this._emit(LogLevel.INFO, msg, args);
  }

  public warn(msg: string, ...args: any[]): void {
    this._emit(LogLevel.WARN, msg, args);
  }

  public error(msg: string, ...args: any[]): void {
    this._emit(LogLevel.ERROR, msg, args);
  }

  // -------------------------------------------------------------------------
  // Extended API
  // -------------------------------------------------------------------------

  /**
   * Returns the current minimum log level.
   */
  public getLevel(): LogLevel {
    return this._level;
  }

  /**
   * Updates the minimum log level at runtime.
   * Useful for enabling debug output without restarting the engine.
   */
  public setLevel(level: LogLevel): void {
    this._level = level;
  }

  /**
   * Adds a transport to the logger's output pipeline.
   * Adding the same transport instance twice is a no-op.
   */
  public addTransport(transport: ILogTransport): void {
    if (!this._transports.includes(transport)) {
      this._transports.push(transport);
    }
  }

  /**
   * Removes a transport from the output pipeline.
   */
  public removeTransport(transport: ILogTransport): void {
    const index = this._transports.indexOf(transport);
    if (index !== -1) {
      this._transports.splice(index, 1);
    }
  }

  /**
   * Creates a child logger that inherits the current transports list by reference
   * but has its own namespace and optionally a different level.
   *
   * The child shares transports — any transport added to the parent after child
   * creation will also appear in the child, which is intentional.
   */
  public child(childNamespace: string, level?: LogLevel): KernelLogger {
    return new KernelLogger(
      `${this.namespace}.${childNamespace}`,
      level ?? this._level,
      this._transports // shared reference
    );
  }

  /**
   * Disposes all transports that implement a dispose method.
   * Idempotent — safe to call multiple times.
   */
  public async dispose(): Promise<void> {
    if (this._isDisposed) {
      return;
    }
    this._isDisposed = true;
    this._level = LogLevel.SILENT;

    await Promise.allSettled(
      this._transports.filter((t) => typeof t.dispose === 'function').map((t) => t.dispose!())
    );
    this._transports.length = 0;
  }

  // -------------------------------------------------------------------------
  // Private helpers
  // -------------------------------------------------------------------------

  private _emit(level: LogLevel, message: string, args: unknown[]): void {
    if (this._isDisposed || level < this._level) {
      return;
    }

    const now = Date.now();
    const record: LogRecord = {
      timestamp: new Date(now).toISOString(),
      timestampMs: now,
      level,
      levelName: LEVEL_NAMES[level] ?? 'UNKNOWN',
      namespace: this.namespace,
      message,
      args: Object.freeze(args),
    };

    for (const transport of this._transports) {
      try {
        transport.write(record);
      } catch {
        // A failing transport must not crash the caller's execution.
      }
    }
  }
}
