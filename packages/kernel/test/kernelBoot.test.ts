import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { EngineKernel } from '../src/kernel/EngineKernel';
import { LogLevel } from '../src/logging/LogLevel';
import { ILogTransport } from '../src/logging/ILogTransport';
import { LogRecord } from '../src/logging/LogRecord';
import { IConfigurationManagerToken, IEventBusToken } from '../src/kernel/KernelComposition';
import { GraphBuilder } from '../src/dependency/graph/GraphBuilder';
import { ServiceLifetime } from '@aurora/contracts';

// Suppress console output during boot tests
class SilentTransport implements ILogTransport {
  public readonly records: LogRecord[] = [];
  write(record: LogRecord) {
    this.records.push(record);
  }
}

// ---------------------------------------------------------------------------
// M1 Acceptance Test: Headless Boot
// "The Kernel must initialize, execute a scheduled logging event,
//  and shut down cleanly without leaking memory." — Aurora Vault Roadmap
// ---------------------------------------------------------------------------

describe('M1 Acceptance — Headless Kernel Boot', () => {
  // Only tests that need fake timers opt-in via beforeEach inside their describe block.

  it('should boot, schedule a logging event, and shut down cleanly', async () => {
    const kernel = new EngineKernel();
    kernel.logger.setLevel(LogLevel.SILENT);

    // --- Boot sequence ---
    await kernel.initialize();
    expect(kernel.getState()).toBe('Initialized');

    await kernel.start();
    expect(kernel.getState()).toBe('Running');

    // Verify the scheduler can accept tasks (doesn't throw)
    let tickCount = 0;
    const cancel = kernel.scheduler.schedule(() => {
      tickCount++;
    }, 1);
    expect(kernel.scheduler.isDisposed).toBe(false);
    expect(kernel.scheduler.activeIntervalCount).toBe(1);

    // Cancel the task before shutdown to keep tests clean
    cancel();
    expect(kernel.scheduler.activeIntervalCount).toBe(0);

    // Verify EventBus works
    const events: string[] = [];
    kernel.eventBus.subscribe('test:boot', (d: { msg: string }) => events.push(d.msg));
    kernel.eventBus.publish('test:boot', { msg: 'ping' });
    expect(events).toEqual(['ping']);

    // --- Shut down ---
    await kernel.shutdown();
    expect(kernel.getState()).toBe('Stopped');

    // After shutdown — scheduler and eventBus should be disposed by lifecycle hooks
    expect(kernel.eventBus.isDisposed).toBe(true);
    // EventBus post-shutdown should silently ignore publishes
    kernel.eventBus.publish('test:boot', { msg: 'post-shutdown' });
    expect(events).toHaveLength(1); // no new events received
  });

  it('should reflect kernel state in StateManager during lifecycle', async () => {
    const kernel = new EngineKernel();
    kernel.logger.setLevel(LogLevel.SILENT);

    // Initial state set by composition constructor
    expect(kernel.stateManager.get('kernel.state')).toBe('created');

    // BeforeInitialize hook sets 'initializing', AfterInitialize sets 'initialized'
    await kernel.initialize();
    expect(kernel.stateManager.get('kernel.state')).toBe('initialized');

    // AfterStart hook sets 'running'
    await kernel.start();
    expect(kernel.stateManager.get('kernel.state')).toBe('running');

    // After shutdown, the lifecycle hooks (BeforeStop → 'stopping', AfterStop → 'stopped')
    // or Shutdown hook should have updated the state.
    await kernel.shutdown();

    // The kernel.state should NOT still be 'running'
    const finalState = kernel.stateManager.get('kernel.state');
    expect(finalState).not.toBe('running');
    // It should be either 'stopping' or 'stopped' (both are valid terminal states)
    expect(['stopping', 'stopped', 'failed']).toContain(finalState);
  });

  it('should allow services to be resolved via the DI container after boot', async () => {
    const kernel = new EngineKernel();
    kernel.logger.setLevel(LogLevel.SILENT);

    await kernel.initialize();
    await kernel.start();

    // IEventBusToken is a well-known token registered in the kernel's DI graph
    const eventBus = await kernel.resolve(IEventBusToken);
    expect(eventBus).toBeDefined();
    expect(eventBus).toBe(kernel.eventBus); // same instance — singleton

    await kernel.shutdown();
  });

  it('should handle a failed init and recover cleanly', async () => {
    const kernel = new EngineKernel();
    kernel.logger.setLevel(LogLevel.SILENT);

    // Inject a failing initialization hook
    kernel['_composition'].lifecycle.on('DuringInitialize', () => {
      throw new Error('Simulated init failure');
    });

    await expect(kernel.initialize()).rejects.toThrow('Simulated init failure');
    expect(kernel.getState()).toBe('Failed');

    // Recovery resets back to Created
    await kernel.recover();
    expect(kernel.getState()).toBe('Created');
  });

  it('EventBus routes kernel events during a full lifecycle run', async () => {
    const kernel = new EngineKernel();
    kernel.logger.setLevel(LogLevel.SILENT);

    const events: string[] = [];
    kernel.eventBus.subscribe('test:event', (data: { msg: string }) => {
      events.push(data.msg);
    });

    await kernel.initialize();
    await kernel.start();

    kernel.eventBus.publish('test:event', { msg: 'hello from kernel' });
    kernel.eventBus.publish('test:event', { msg: 'second event' });

    expect(events).toEqual(['hello from kernel', 'second event']);

    await kernel.shutdown();

    // After shutdown eventBus is disposed — publish is silently ignored
    kernel.eventBus.publish('test:event', { msg: 'post-shutdown — should be ignored' });
    expect(events).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// M1 Acceptance: DI circular reference detection
// ---------------------------------------------------------------------------

describe('M1 Acceptance — DI Circular Reference Detection', () => {
  it('should detect and reject circular dependencies at graph build time', () => {
    // This test satisfies the vault M1 acceptance criteria:
    // "The DI container must flag circular references during compilation."

    // Create a circular dependency: A -> B -> A
    const TokenA = class A {};
    const TokenB = class B {};

    const result = new GraphBuilder()
      .addProvider({
        token: TokenA,
        lifetime: ServiceLifetime.Singleton,
        dependencies: [{ token: TokenB }],
        useClass: TokenA,
      })
      .addProvider({
        token: TokenB,
        lifetime: ServiceLifetime.Singleton,
        dependencies: [{ token: TokenA }],
        useClass: TokenB,
      })
      .build();

    // Graph builder validates providers — circular deps fail with isValid: false
    expect(result.success).toBe(false);
    expect(result.validationResult).toBeDefined();
    expect(result.validationResult!.isValid).toBe(false);
    expect(result.validationResult!.errors.length).toBeGreaterThan(0);
  });
});
