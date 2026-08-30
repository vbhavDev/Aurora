import { describe, it, expect, beforeEach } from 'vitest';
import { LogConsole, ILogEntry } from '../src/index';

describe('LogConsole', () => {
  let logConsole: LogConsole;

  beforeEach(() => {
    logConsole = new LogConsole();
  });

  it('should store and filter log streams by level and search query', () => {
    logConsole.debug('kernel', 'Initialized kernel hardware abstraction.');
    logConsole.info('runtime', 'Mounted Desktop Workspace 1.');
    logConsole.warn('sdk', 'Deprecated API access in plugin.');
    logConsole.error('render', 'Shader compilation failed.');

    const errorLogs = logConsole.getLogs({ minLevel: 'error' });
    expect(errorLogs.length).toBe(1);
    expect(errorLogs[0].source).toBe('render');

    const searchLogs = logConsole.getLogs({ searchQuery: 'Workspace' });
    expect(searchLogs.length).toBe(1);
    expect(searchLogs[0].source).toBe('runtime');
  });

  it('should trigger real-time log listeners', () => {
    const received: ILogEntry[] = [];
    logConsole.onLog((entry) => {
      received.push(entry);
    });

    logConsole.info('app', 'Test event message.');
    expect(received.length).toBe(1);
    expect(received[0].message).toBe('Test event message.');
  });
});
