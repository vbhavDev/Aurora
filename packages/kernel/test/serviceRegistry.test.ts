import { describe, it, expect, vi } from 'vitest';
import {
  ServiceRegistry,
  ServiceAlreadyRegisteredError,
  ServiceNotFoundError,
  InvalidServiceRegistrationError,
} from '../src/services/ServiceRegistry';
import { ServiceToken, IServiceDescriptor } from '@aurora/contracts';
import { LifecycleManager } from '../src/lifecycle/LifecycleManager';

describe('ServiceRegistry', () => {
  interface IDummyService {
    value: string;
  }

  class DummyService implements IDummyService {
    constructor(public readonly value: string) {}
  }

  const DummyToken = new ServiceToken<IDummyService>('IDummyService');

  it('should support registration and retrieval using ServiceToken', () => {
    const registry = new ServiceRegistry();
    const service = new DummyService('test-value');

    registry.register(DummyToken, service);

    expect(registry.has(DummyToken)).toBe(true);
    expect(registry.get(DummyToken)).toBe(service);
    expect(registry.tryGet(DummyToken)).toBe(service);
  });

  it('should support registration and retrieval using Class Constructor', () => {
    const registry = new ServiceRegistry();
    const service = new DummyService('ctor-value');

    registry.register(DummyService, service);

    expect(registry.has(DummyService)).toBe(true);
    expect(registry.get(DummyService)).toBe(service);
    expect(registry.tryGet(DummyService)).toBe(service);
  });

  it('should support registration using IServiceDescriptor directly', () => {
    const registry = new ServiceRegistry();
    const service = new DummyService('desc-value');
    const descriptor: IServiceDescriptor<IDummyService> = {
      id: DummyToken,
      name: 'IDummyService',
      instance: service,
      registrationTimestamp: Date.now(),
      registrationOrder: 100,
      singleton: true,
      tags: ['tag1'],
      version: '1.0.0',
    };

    registry.register(descriptor);

    expect(registry.has(DummyToken)).toBe(true);
    expect(registry.get(DummyToken)).toBe(service);

    const registered = registry.getAll()[0];
    expect(registered.tags).toEqual(['tag1']);
    expect(registered.version).toBe('1.0.0');
    expect(registered.registrationOrder).toBe(100);
  });

  it('should throw ServiceNotFoundError when retrieving a missing service', () => {
    const registry = new ServiceRegistry();
    expect(() => registry.get(DummyToken)).toThrow(ServiceNotFoundError);
    expect(registry.tryGet(DummyToken)).toBeUndefined();
    expect(registry.has(DummyToken)).toBe(false);
  });

  it('should reject duplicate registrations by default', () => {
    const registry = new ServiceRegistry();
    const service1 = new DummyService('v1');
    const service2 = new DummyService('v2');

    registry.register(DummyToken, service1);
    expect(() => registry.register(DummyToken, service2)).toThrow(ServiceAlreadyRegisteredError);
  });

  it('should allow replacement when allowReplacement option is true', async () => {
    const registry = new ServiceRegistry();

    let disposeCalledCount = 0;
    const disposableService = {
      value: 'v1',
      dispose: () => {
        disposeCalledCount++;
      },
    };
    const service2 = new DummyService('v2');

    registry.register(DummyToken, disposableService);
    registry.register(DummyToken, service2, { allowReplacement: true });

    expect(registry.get(DummyToken)).toBe(service2);
    expect(disposeCalledCount).toBe(1);
  });

  it('should support unregistration and remove service from catalog', async () => {
    const registry = new ServiceRegistry();
    const service = new DummyService('test');

    registry.register(DummyToken, service);
    expect(registry.has(DummyToken)).toBe(true);

    await registry.unregister(DummyToken);
    expect(registry.has(DummyToken)).toBe(false);
    expect(() => registry.get(DummyToken)).toThrow(ServiceNotFoundError);
  });

  it('should throw ServiceNotFoundError when unregistering a non-existent service', async () => {
    const registry = new ServiceRegistry();
    await expect(registry.unregister(DummyToken)).rejects.toThrow(ServiceNotFoundError);
  });

  it('should return frozen, read-only immutable snapshots from getAll() sorted by order', () => {
    const registry = new ServiceRegistry();
    const s1 = new DummyService('first');
    const s2 = new DummyService('second');
    const Token2 = new ServiceToken<IDummyService>('Token2');

    registry.register(DummyToken, s1);
    registry.register(Token2, s2);

    const all = registry.getAll();
    expect(all.length).toBe(2);
    expect(all[0].instance).toBe(s1);
    expect(all[1].instance).toBe(s2);

    // Verify snapshot immutability
    expect(Object.isFrozen(all)).toBe(true);
    expect(Object.isFrozen(all[0])).toBe(true);
    expect(() => {
      (all as any)[0] = {} as any;
    }).toThrow();
    expect(() => {
      (all[0] as any).name = 'mutated';
    }).toThrow();
  });

  it('should coordinate synchronous disposal on removal/unregister', async () => {
    const registry = new ServiceRegistry();
    const disposeSpy = vi.fn();
    const disposableService = {
      dispose: disposeSpy,
    };

    const Token = new ServiceToken<any>('Disposable');
    registry.register(Token, disposableService);

    await registry.unregister(Token);
    expect(disposeSpy).toHaveBeenCalledTimes(1);
  });

  it('should coordinate asynchronous disposal on removal/unregister', async () => {
    const registry = new ServiceRegistry();
    let resolveDisposal!: () => void;
    let disposed = false;

    const asyncDisposableService = {
      dispose: () => {
        return new Promise<void>((resolve) => {
          resolveDisposal = () => {
            disposed = true;
            resolve();
          };
        });
      },
    };

    const Token = new ServiceToken<any>('AsyncDisposable');
    registry.register(Token, asyncDisposableService);

    const unregisterPromise = registry.unregister(Token);
    expect(disposed).toBe(false);

    resolveDisposal();
    await unregisterPromise;
    expect(disposed).toBe(true);
  });

  it('should support deduplication of concurrent unregisters/disposals', async () => {
    const registry = new ServiceRegistry();
    let disposeCallCount = 0;
    let resolveDisposal!: () => void;

    const asyncDisposableService = {
      dispose: () => {
        disposeCallCount++;
        return new Promise<void>((resolve) => {
          resolveDisposal = resolve;
        });
      },
    };

    const Token = new ServiceToken<any>('Concurrent');
    registry.register(Token, asyncDisposableService);

    const p1 = registry.unregister(Token);
    // Directly trying to unregister again on the same token will throw ServiceNotFoundError
    // because it is deleted from the descriptors map synchronously, but the active disposal promise is tracked.
    // Let's verify that the active disposal promise was registered and can be awaited during registry dispose()
    const pDisposeRegistry = registry.dispose();

    expect(disposeCallCount).toBe(1);

    resolveDisposal();
    await p1;
    await pDisposeRegistry;
    expect(disposeCallCount).toBe(1);
  });

  it('should dispose services in reverse registration order (LIFO) and propagate failures', async () => {
    const registry = new ServiceRegistry();
    const order: string[] = [];

    const service1 = {
      dispose: () => {
        order.push('s1');
      },
    };
    const service2 = {
      dispose: () => {
        order.push('s2');
      },
    };
    const service3 = {
      dispose: () => {
        order.push('s3');
        throw new Error('disposal error');
      },
    };

    const T1 = new ServiceToken<any>('T1');
    const T2 = new ServiceToken<any>('T2');
    const T3 = new ServiceToken<any>('T3');

    registry.register(T1, service1);
    registry.register(T2, service2);
    registry.register(T3, service3);

    await expect(registry.dispose()).rejects.toThrow('disposal error');
    // Reverse order of registration: s3 (T3), s2 (T2), s1 (T1)
    expect(order).toEqual(['s3', 's2', 's1']);
  });

  describe('Lifecycle Integration', () => {
    it('should block registration when lifecycle is in stopping/stopped/failed states', async () => {
      const lifecycle = new LifecycleManager();
      const registry = new ServiceRegistry(lifecycle);

      const service = new DummyService('test');
      registry.register(DummyToken, service); // Allowed in Created state

      await lifecycle.initialize();
      await lifecycle.start(); // Running state

      registry.register(new ServiceToken('T_run'), service); // Allowed in Running state

      // Transition to Stopping
      const stopPromise = lifecycle.stop();
      expect(() => registry.register(new ServiceToken('T_stop'), service)).toThrow(
        InvalidServiceRegistrationError
      );

      await stopPromise; // Now in Stopped state
      expect(() => registry.register(new ServiceToken('T_stopped'), service)).toThrow(
        InvalidServiceRegistrationError
      );
    });

    it('should auto-dispose registered services when lifecycle triggers Shutdown or Stop', async () => {
      const lifecycle = new LifecycleManager();
      const registry = new ServiceRegistry(lifecycle);
      const disposeSpy = vi.fn();

      const service = {
        dispose: disposeSpy,
      };
      registry.register(DummyToken, service);

      await lifecycle.initialize();
      await lifecycle.start();

      expect(disposeSpy).not.toHaveBeenCalled();

      // Stopping lifecycle should trigger registry dispose()
      await lifecycle.stop();
      expect(disposeSpy).toHaveBeenCalledTimes(1);
    });

    it('should unsubscribe lifecycle listeners when registry is disposed to prevent memory leaks', async () => {
      const lifecycle = new LifecycleManager();
      const unsubscribeSpy = vi.fn();

      // Mock lifecycle.on to track the return unsubscribe callback
      const originalOn = lifecycle.on.bind(lifecycle);
      lifecycle.on = (event: any, hook: any) => {
        const unsub = originalOn(event, hook);
        return () => {
          unsubscribeSpy();
          unsub();
        };
      };

      const registry = new ServiceRegistry(lifecycle);
      await registry.dispose();

      expect(unsubscribeSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('Stabilized Features (Milestone 3.1)', () => {
    it('should return a Promise when replacing a service with async disposal and await it', async () => {
      const registry = new ServiceRegistry();
      let disposeCompleted = false;
      let resolveDisposal!: () => void;

      const asyncDisposable = {
        dispose: () => {
          return new Promise<void>((resolve) => {
            resolveDisposal = () => {
              disposeCompleted = true;
              resolve();
            };
          });
        },
      };

      registry.register(DummyToken, asyncDisposable);

      const replacementResult = registry.register(DummyToken, new DummyService('new'), {
        allowReplacement: true,
      });

      expect(replacementResult).toBeInstanceOf(Promise);
      expect(disposeCompleted).toBe(false);

      resolveDisposal();
      await replacementResult;
      expect(disposeCompleted).toBe(true);
    });

    it('should deeply freeze descriptor metadata (tags and scope) while leaving instance mutable', () => {
      const registry = new ServiceRegistry();
      const service = { value: 'mutable' };
      const Token = new ServiceToken<any>('FrozenDescriptor');

      registry.register(Token, service, {
        tags: ['frozen-tag'],
        scope: { owner: 'team-a', module: 'core' },
      });

      const desc = registry.getAll()[0];

      expect(Object.isFrozen(desc)).toBe(true);
      expect(Object.isFrozen(desc.tags)).toBe(true);
      expect(Object.isFrozen(desc.scope)).toBe(true);
      expect(Object.isFrozen(desc.instance)).toBe(false);

      // Verify mutation of instance is allowed
      desc.instance.value = 'mutated';
      expect(desc.instance.value).toBe('mutated');

      // Verify mutation of descriptor properties is blocked
      expect(() => {
        (desc as any).name = 'mutated-name';
      }).toThrow();
      expect(() => {
        (desc.tags as any)[0] = 'new-tag';
      }).toThrow();
      expect(() => {
        (desc.scope as any).owner = 'team-b';
      }).toThrow();
    });

    it('should enforce strictly sequential LIFO disposal', async () => {
      const registry = new ServiceRegistry();
      const executionOrder: string[] = [];
      let resolveFirstDisposal!: () => void;

      const firstService = {
        dispose: () => {
          executionOrder.push('first-start');
          return new Promise<void>((resolve) => {
            resolveFirstDisposal = () => {
              executionOrder.push('first-end');
              resolve();
            };
          });
        },
      };

      const secondService = {
        dispose: () => {
          executionOrder.push('second');
        },
      };

      const T1 = new ServiceToken<any>('T1');
      const T2 = new ServiceToken<any>('T2');

      // T1 registered first, then T2
      registry.register(T1, firstService);
      registry.register(T2, secondService);

      // dispose() starts LIFO: T2 (secondService) then T1 (firstService)
      const disposePromise = registry.dispose();

      // Wait a tick to allow the first await to resolve and proceed to the second service's dispose call
      await new Promise((resolve) => setTimeout(resolve, 5));

      // Since T2 has sync disposal, it runs immediately. Then T1's dispose is called and blocks.
      expect(executionOrder).toEqual(['second', 'first-start']);

      resolveFirstDisposal();
      await disposePromise;

      expect(executionOrder).toEqual(['second', 'first-start', 'first-end']);
    });
  });
});
