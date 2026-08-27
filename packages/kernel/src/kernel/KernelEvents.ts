// src/kernel/KernelEvents.ts
import { LifecycleManager } from '../lifecycle/LifecycleManager';
import { ResolverEventEmitter } from '../dependency/resolver/ResolverEvents';
import { ResolverPipeline } from '../dependency/resolver/ResolverPipeline';

/**
 * Public event façade for the EngineKernel.
 * It forwards events from the LifecycleManager and ResolverPipeline to external listeners.
 * No event payloads are altered – the original data is emitted unchanged.
 */
export class KernelEvents {
  private readonly _lifecycle: LifecycleManager;
  private readonly _resolver: ResolverPipeline;
  private readonly _emitter: ResolverEventEmitter;

  constructor(lifecycle: LifecycleManager, resolver: ResolverPipeline) {
    this._lifecycle = lifecycle;
    this._resolver = resolver;
    // Reuse the same underlying emitter from the resolver for all kernel events.
    this._emitter = (resolver as any)._events as ResolverEventEmitter;

    // Forward lifecycle events using the emitter's on/off mechanism.
    // Consumers will subscribe via KernelEvents#on/off.
    this._lifecycle.on('Shutdown', () => this._emitter.emit('resolution:success', {
      token: 'kernel:shutdown',
      instance: null,
      durationMs: 0,
      context: {} as any
    }));
  }

  /** Register a listener for a kernel event. */
  public on<K extends keyof any>(event: K, listener: (data: any) => void): () => void {
    // Type safety is intentionally lenient – events are forwarded from underlying emitters.
    return this._emitter.on(event as any, listener as any);
  }

  /** Unregister a listener for a kernel event. */
  public off<K extends keyof any>(event: K, listener: (data: any) => void): void {
    this._emitter.off(event as any, listener as any);
  }
}
