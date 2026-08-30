import { describe, it, expect, beforeEach } from 'vitest';
import { DevToolsBridge, IDevToolsMessage } from '../src/index';

describe('DevToolsBridge', () => {
  let bridge: DevToolsBridge;

  beforeEach(() => {
    bridge = new DevToolsBridge();
    bridge.connect();
  });

  it('should route messages to channel handlers', async () => {
    const received: IDevToolsMessage[] = [];

    bridge.onMessage('inspector', (msg) => {
      received.push(msg);
    });

    await bridge.sendEvent('inspector', 'inspect-node', { nodeId: 'node_123' });

    expect(received.length).toBe(1);
    expect(received[0].action).toBe('inspect-node');
    expect((received[0].payload as { nodeId: string }).nodeId).toBe('node_123');
  });

  it('should maintain message history buffers', async () => {
    await bridge.sendEvent('logger', 'log-entry', { text: 'Hello' });
    await bridge.sendEvent('profiler', 'metric', { fps: 60 });

    const allHistory = bridge.getHistory();
    const loggerHistory = bridge.getHistory('logger');

    expect(allHistory.length).toBe(2);
    expect(loggerHistory.length).toBe(1);
    expect(loggerHistory[0].channel).toBe('logger');
  });
});
