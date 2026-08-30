// src/kernel/KernelDiagnostics.ts
import { LifecycleManager } from '../lifecycle/LifecycleManager';
import { ServiceRegistry } from '../services/ServiceRegistry';
import { IDependencyGraph } from '@aurora/contracts';
import { ResolverPipeline } from '../dependency/resolver/ResolverPipeline';
import { ConfigurationManager } from '../config/ConfigurationManager';

/**
 * Provides an immutable snapshot of kernel diagnostics.
 * Consumers receive a deep-frozen plain object.
 */
export class KernelDiagnostics {
  constructor(
    private readonly lifecycle: LifecycleManager,
    private readonly registry: ServiceRegistry,
    private readonly graph: IDependencyGraph,
    private readonly resolver: ResolverPipeline,
    private readonly configurationManager: ConfigurationManager
  ) {}

  /** Returns a snapshot of all diagnostics. */
  public getSnapshot() {
    const lifecycleContext = this.lifecycle.getContext();
    const services = this.registry.getAll();
    const graphInfo = {
      nodeCount: this.graph.getProviderCount(),
      edgeCount: this.graph.getEdgeCount(),
      hasCycles: this.graph.containsCycle(),
      cycles: this.graph.getCycles(),
    };
    return Object.freeze({
      lifecycle: lifecycleContext,
      services,
      graph: Object.freeze(graphInfo),
      resolver: this.resolver.getStats(),
      configuration: this.configurationManager.getDiagnostics(),
    });
  }
}
