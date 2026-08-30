import { describe, it, expect, vi, beforeEach } from 'vitest';
import { KernelLogger } from '../src/logging/KernelLogger';
import { LogLevel } from '../src/logging/LogLevel';
import { ILogTransport } from '../src/logging/ILogTransport';
import { LogRecord } from '../src/logging/LogRecord';

// ---------------------------------------------------------------------------
// Spy transport — captures records without writing to console
// ---------------------------------------------------------------------------

class SpyTransport implements ILogTransport {
  public readonly records: LogRecord[] = [];
  public disposed = false;

  write(record: LogRecord): void {
    this.records.push(record);
  }

  dispose(): void {
    this.disposed = true;
  }
}

// ---------------------------------------------------------------------------
// Level filtering
// ---------------------------------------------------------------------------

describe('KernelLogger — level filtering', () => {
  it('should emit records at or above the configured level', () => {
    const spy = new SpyTransport();
    const logger = new KernelLogger('test', LogLevel.INFO, [spy]);

    logger.debug('debug message');
    logger.info('info message');
    logger.warn('warn message');
    logger.error('error message');

    expect(spy.records).toHaveLength(3); // info, warn, error
    expect(spy.records[0].levelName).toBe('INFO');
    expect(spy.records[1].levelName).toBe('WARN');
    expect(spy.records[2].levelName).toBe('ERROR');
  });

  it('should emit nothing when level is SILENT', () => {
    const spy = new SpyTransport();
    const logger = new KernelLogger('test', LogLevel.SILENT, [spy]);

    logger.debug('d');
    logger.info('i');
    logger.warn('w');
    logger.error('e');

    expect(spy.records).toHaveLength(0);
  });

  it('should emit all levels when level is DEBUG', () => {
    const spy = new SpyTransport();
    const logger = new KernelLogger('test', LogLevel.DEBUG, [spy]);

    logger.debug('d');
    logger.info('i');
    logger.warn('w');
    logger.error('e');

    expect(spy.records).toHaveLength(4);
  });

  it('setLevel() updates threshold at runtime', () => {
    const spy = new SpyTransport();
    const logger = new KernelLogger('test', LogLevel.ERROR, [spy]);

    logger.info('should be suppressed');
    expect(spy.records).toHaveLength(0);

    logger.setLevel(LogLevel.INFO);
    logger.info('should appear now');
    expect(spy.records).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// Record shape
// ---------------------------------------------------------------------------

describe('KernelLogger — record shape', () => {
  it('should produce correctly shaped LogRecord', () => {
    const spy = new SpyTransport();
    const logger = new KernelLogger('kernel.lifecycle', LogLevel.DEBUG, [spy]);

    const before = Date.now();
    logger.info('started', { phase: 1 });
    const after = Date.now();

    expect(spy.records).toHaveLength(1);
    const record = spy.records[0]!;

    expect(record.namespace).toBe('kernel.lifecycle');
    expect(record.message).toBe('started');
    expect(record.level).toBe(LogLevel.INFO);
    expect(record.levelName).toBe('INFO');
    expect(record.timestampMs).toBeGreaterThanOrEqual(before);
    expect(record.timestampMs).toBeLessThanOrEqual(after);
    expect(record.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(record.args).toEqual([{ phase: 1 }]);
    expect(Object.isFrozen(record.args)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Transports
// ---------------------------------------------------------------------------

describe('KernelLogger — transport management', () => {
  it('should route records to all transports', () => {
    const spy1 = new SpyTransport();
    const spy2 = new SpyTransport();
    const logger = new KernelLogger('test', LogLevel.DEBUG, [spy1, spy2]);

    logger.info('hello');

    expect(spy1.records).toHaveLength(1);
    expect(spy2.records).toHaveLength(1);
  });

  it('addTransport() registers a new sink', () => {
    const spy = new SpyTransport();
    const logger = new KernelLogger('test', LogLevel.DEBUG, []);

    logger.addTransport(spy);
    logger.info('test');

    expect(spy.records).toHaveLength(1);
  });

  it('addTransport() is idempotent — same instance added twice only appears once', () => {
    const spy = new SpyTransport();
    const logger = new KernelLogger('test', LogLevel.DEBUG, []);

    logger.addTransport(spy);
    logger.addTransport(spy);
    logger.info('test');

    expect(spy.records).toHaveLength(1);
  });

  it('removeTransport() stops routing to that sink', () => {
    const spy = new SpyTransport();
    const logger = new KernelLogger('test', LogLevel.DEBUG, [spy]);

    logger.info('before remove');
    logger.removeTransport(spy);
    logger.info('after remove');

    expect(spy.records).toHaveLength(1);
  });

  it('a throwing transport does not crash the logger or stop other transports', () => {
    const badTransport: ILogTransport = {
      write: () => {
        throw new Error('transport crash');
      },
    };
    const spy = new SpyTransport();
    const logger = new KernelLogger('test', LogLevel.DEBUG, [badTransport, spy]);

    expect(() => logger.info('hello')).not.toThrow();
    expect(spy.records).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// Child loggers
// ---------------------------------------------------------------------------

describe('KernelLogger — child loggers', () => {
  it('child() produces a logger with a namespaced identifier', () => {
    const spy = new SpyTransport();
    const parent = new KernelLogger('kernel', LogLevel.DEBUG, [spy]);
    const child = parent.child('scheduler');

    child.info('tick');

    expect(spy.records).toHaveLength(1);
    expect(spy.records[0]!.namespace).toBe('kernel.scheduler');
  });

  it('child() inherits parent transports by reference', () => {
    const spy = new SpyTransport();
    const parent = new KernelLogger('root', LogLevel.DEBUG, [spy]);
    const child = parent.child('sub');

    parent.info('from parent');
    child.info('from child');

    expect(spy.records).toHaveLength(2);
  });

  it('child() can override log level independently', () => {
    const spy = new SpyTransport();
    const parent = new KernelLogger('root', LogLevel.ERROR, [spy]);
    const child = parent.child('verbose', LogLevel.DEBUG);

    parent.debug('parent debug — suppressed');
    child.debug('child debug — should appear');

    expect(spy.records).toHaveLength(1);
    expect(spy.records[0]!.namespace).toBe('root.verbose');
  });
});

// ---------------------------------------------------------------------------
// Lifecycle
// ---------------------------------------------------------------------------

describe('KernelLogger — lifecycle', () => {
  it('dispose() calls dispose on each transport', async () => {
    const spy = new SpyTransport();
    const logger = new KernelLogger('test', LogLevel.DEBUG, [spy]);

    await logger.dispose();

    expect(spy.disposed).toBe(true);
  });

  it('no records are emitted after dispose()', async () => {
    const spy = new SpyTransport();
    const logger = new KernelLogger('test', LogLevel.DEBUG, [spy]);

    await logger.dispose();
    logger.info('after dispose');

    // spy was already cleared by dispose, but also the logger is silent
    expect(spy.records).toHaveLength(0);
  });

  it('dispose() is idempotent', async () => {
    const spy = new SpyTransport();
    const logger = new KernelLogger('test', LogLevel.DEBUG, [spy]);

    await expect(Promise.all([logger.dispose(), logger.dispose()])).resolves.not.toThrow();
  });
});
