import { ILogTransport } from './ILogTransport';
import { LogRecord } from './LogRecord';
import { LogLevel } from './LogLevel';

/**
 * Writes log records to the process console using coloured, human-readable output.
 *
 * Format: [HH:MM:SS.mmm] [LEVEL] [namespace] message ...args
 *
 * Uses the appropriate console method per level so that browser / Electron DevTools
 * can filter by severity natively.
 */
export class ConsoleTransport implements ILogTransport {
  private static readonly LEVEL_COLORS: Record<string, string> = {
    DEBUG: '\x1b[36m', // Cyan
    INFO: '\x1b[32m', // Green
    WARN: '\x1b[33m', // Yellow
    ERROR: '\x1b[31m', // Red
  };
  private static readonly RESET = '\x1b[0m';
  private static readonly DIM = '\x1b[2m';

  /** Set to false in non-TTY environments to strip ANSI codes. */
  public useColors: boolean;

  constructor(options?: { useColors?: boolean }) {
    // Default to true only when stdout is a TTY-like environment.
    this.useColors =
      options?.useColors ?? (typeof process !== 'undefined' && !!process.stdout?.isTTY);
  }

  public write(record: LogRecord): void {
    const time = ConsoleTransport._formatTime(record.timestampMs);
    const levelTag = this._colorize(record.levelName, record.levelName);
    const ns = this.useColors
      ? `${ConsoleTransport.DIM}[${record.namespace}]${ConsoleTransport.RESET}`
      : `[${record.namespace}]`;
    const line = `[${time}] ${levelTag} ${ns} ${record.message}`;

    const extraArgs = record.args.length > 0 ? record.args : [];

    switch (record.level) {
      case LogLevel.DEBUG:
        console.debug(line, ...extraArgs);
        break;
      case LogLevel.WARN:
        console.warn(line, ...extraArgs);
        break;
      case LogLevel.ERROR:
        console.error(line, ...extraArgs);
        break;
      default:
        console.info(line, ...extraArgs);
    }
  }

  private _colorize(levelName: string, text: string): string {
    if (!this.useColors) {
      return `[${text}]`;
    }
    const color = ConsoleTransport.LEVEL_COLORS[levelName] ?? '';
    return `${color}[${text}]${ConsoleTransport.RESET}`;
  }

  private static _formatTime(ms: number): string {
    const d = new Date(ms);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    const mmm = String(d.getMilliseconds()).padStart(3, '0');
    return `${hh}:${mm}:${ss}.${mmm}`;
  }
}
