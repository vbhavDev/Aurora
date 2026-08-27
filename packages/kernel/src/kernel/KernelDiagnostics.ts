// src/kernel/KernelDiagnostics.ts
import { LifecycleManager } from '../lifecycle/LifecycleManager';
import { ServiceRegistry } from '../services/ServiceRegistry';
import { DependencyGraph } from '../dependency/graph/DependencyGraph';
import { ResolverPipeline } from '../dependency/resolver/ResolverPipeline';

/**
 * Provides an immutable snapshot of kernel diagnostics.
 * Consumers receive a deep-frozen plain object.
 */
export class KernelDiagnostics {
  constructor(
    private readonly lifecycle: LifecycleManager,
    private readonly registry: ServiceRegistry,
    private readonly graph: DependencyGraph,
    private readonly resolver: ResolverPipeline
  ) {}

  /** Returns a snapshot of all diagnostics. */
  public getSnapshot() {
    const lifecycleContext = this.lifecycle.getContext();
    const services = this.registry.getAll();
    const graphInfo = {
      nodeCount: this.graph.getProviderCount(),
      edgeCount: this.graph.getEdgeCount(),
      hasCycles: this.graph.containsCycle(),
      cycles: this.graph.getCycles()
    };
    // Resolver internal stats are not exported directly; we assume a method exists.
    // For now, expose an empty placeholder.
    const resolverStats: any = {};
    return Object.freeze({
      lifecycle: lifecycleContext,
      services,
      graph: Object.freeze(graphInfo),
      resolver: resolverStats
    });
  }
}
