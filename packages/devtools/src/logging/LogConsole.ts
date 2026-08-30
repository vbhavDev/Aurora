export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface ILogEntry {
  id: string;
  level: LogLevel;
  source: string;
  message: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface LogFilterOptions {
  minLevel?: LogLevel;
  source?: string;
  searchQuery?: string;
  startTime?: number;
  endTime?: number;
}

export type LogListener = (entry: ILogEntry) => void;

const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

export class LogConsole {
  private logs: ILogEntry[] = [];
  private listeners: Set<LogListener> = new Set();
  private maxLogs: number = 1000;

  constructor(maxLogs: number = 1000) {
    this.maxLogs = maxLogs;
  }

  public log(
    level: LogLevel,
    source: string,
    message: string,
    metadata?: Record<string, unknown>
  ): ILogEntry {
    const entry: ILogEntry = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      level,
      source,
      message,
      timestamp: Date.now(),
      metadata,
    };

    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    this.notifyListeners(entry);
    return entry;
  }

  public debug(source: string, message: string, metadata?: Record<string, unknown>): ILogEntry {
    return this.log('debug', source, message, metadata);
  }

  public info(source: string, message: string, metadata?: Record<string, unknown>): ILogEntry {
    return this.log('info', source, message, metadata);
  }

  public warn(source: string, message: string, metadata?: Record<string, unknown>): ILogEntry {
    return this.log('warn', source, message, metadata);
  }

  public error(source: string, message: string, metadata?: Record<string, unknown>): ILogEntry {
    return this.log('error', source, message, metadata);
  }

  public onLog(listener: LogListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getLogs(filter?: LogFilterOptions): ILogEntry[] {
    if (!filter) return [...this.logs];

    return this.logs.filter((entry) => {
      if (filter.minLevel) {
        const minPriority = LOG_LEVEL_PRIORITY[filter.minLevel];
        const entryPriority = LOG_LEVEL_PRIORITY[entry.level];
        if (entryPriority < minPriority) return false;
      }

      if (filter.source && entry.source !== filter.source) {
        return false;
      }

      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        const matchesMsg = entry.message.toLowerCase().includes(query);
        const matchesSource = entry.source.toLowerCase().includes(query);
        if (!matchesMsg && !matchesSource) return false;
      }

      if (filter.startTime && entry.timestamp < filter.startTime) {
        return false;
      }

      if (filter.endTime && entry.timestamp > filter.endTime) {
        return false;
      }

      return true;
    });
  }

  public clear(): void {
    this.logs = [];
  }

  public exportJSON(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  private notifyListeners(entry: ILogEntry): void {
    for (const listener of this.listeners) {
      try {
        listener(entry);
      } catch (err) {
        console.error('Error in LogListener:', err);
      }
    }
  }
}
