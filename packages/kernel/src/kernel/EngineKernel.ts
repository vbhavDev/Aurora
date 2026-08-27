// src/kernel/EngineKernel.ts
import { KernelComposition } from './KernelComposition';
import { KernelBuilder } from './KernelBuilder';
import { KernelEvents } from './KernelEvents';
import { KernelDiagnostics } from './KernelDiagnostics';
import { LifecycleState } from '@aurora/contracts';
import { ServiceRegistry } from '../services/ServiceRegistry';
import { ResolverPipeline } from '../dependency/resolver/ResolverPipeline';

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
  public resolve<T>(token: any): Promise<T> {
    return this._composition.resolver.resolve<T>(token);
  }

  /** Register a service – thin wrapper around ServiceRegistry */
  public register<T>(...args: any[]): any {
    // ServiceRegistry has overloads; we forward the call.
    const registry: ServiceRegistry = (this._composition as any).registry;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    return (registry as any).register<T>(...args);
  }

  /** Get an immutable snapshot of diagnostics */
  public getDiagnostics(): any {
    return this._composition.diagnostics.getSnapshot();
  }

  /** Version string – immutable for kernel lifetime */
  public getVersion(): string {
    // The package version is exported from the root index; reuse it.
    // Import lazily to avoid circular deps.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { packageVersion } = require('./../index');
    return packageVersion;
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
