// src/kernel/EngineKernel.ts
import { KernelComposition } from './KernelComposition';
import { KernelBuilder } from './KernelBuilder';
import { KernelEvents } from './KernelEvents';
import {
  IConfigurationManager,
  IModuleLoader,
  IResourceManager,
  InjectionIdentifier,
  LifecycleState,
} from '@aurora/contracts';
import { ServiceRegistry } from '../services/ServiceRegistry';
import { EventBus } from '../events/EventBus';
import { KernelLogger } from '../logging/KernelLogger';
import { KernelScheduler } from '../scheduler/KernelScheduler';
import { StateManager } from '../state/StateManager';

/**
 * EngineKernel is the public composition root of the Aurora engine.
 * It orchestrates the frozen subsystems without containing business logic.
 * All operations are delegated to the underlying components.
 */
export class EngineKernel {
  private readonly _composition: KernelComposition;

  constructor() {
    // Internal wiring of subsystems.
    this._composition = new KernelComposition();
  }

  /** Lifecycle delegation */
  public initialize(): Promise<void> {
    return this._composition.lifecycle.initialize();
  }

  public start(): Promise<void> {
    return this._composition.lifecycle.start();
  }

  public stop(): Promise<void> {
    return this._composition.lifecycle.stop();
  }

  public shutdown(): Promise<void> {
    return this._composition.lifecycle.shutdown();
  }

  /** Resolve a token via the resolver pipeline */
  public resolve<T>(token: InjectionIdentifier<T>): Promise<T> {
    return this._composition.resolver.resolve<T>(token);
  }

  /** The kernel-owned, independently testable configuration service. */
  public get configuration(): IConfigurationManager {
    return this._composition.configurationManager;
  }

  /** The kernel-wide event bus. */
  public get eventBus(): EventBus {
    return this._composition.eventBus;
  }

  /** The kernel root logger. */
  public get logger(): KernelLogger {
    return this._composition.logger;
  }

  /** The kernel task scheduler. */
  public get scheduler(): KernelScheduler {
    return this._composition.scheduler;
  }

  /** The kernel runtime state manager. */
  public get stateManager(): StateManager {
    return this._composition.stateManager;
  }

  /** The module loader. */
  public get moduleLoader(): IModuleLoader {
    return this._composition.moduleLoader;
  }

  /** The resource manager. */
  public get resourceManager(): IResourceManager {
    return this._composition.resourceManager;
  }

  /** Register a service – thin wrapper around ServiceRegistry */
  public register(...args: any[]): unknown {
    // ServiceRegistry has overloads; we forward the call.
    const registry: ServiceRegistry = (this._composition as any).registry;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    return (registry as any).register(...args);
  }

  /** Get an immutable snapshot of diagnostics */
  public getDiagnostics(): any {
    return this._composition.diagnostics.getSnapshot();
  }

  /** Version string – immutable for kernel lifetime */
  public getVersion(): string {
    return '0.1.0';
  }

  /** Recover the lifecycle after a failed initialization, when supported. */
  public recover(): Promise<void> {
    return this._composition.lifecycle.recover();
  }

  /** Current lifecycle state */
  public getState(): LifecycleState {
    return this._composition.lifecycle.getState();
  }

  /** Event façade – forward on/off to KernelEvents */
  public on<K extends keyof any>(event: K, listener: (data: any) => void): () => void {
    return (this._composition.events as KernelEvents).on(event, listener);
  }

  public off<K extends keyof any>(event: K, listener: (data: any) => void): void {
    (this._composition.events as KernelEvents).off(event, listener);
  }
}

/** Export a ready‑to‑use builder for consumers */
export const engineKernelBuilder = new KernelBuilder();
