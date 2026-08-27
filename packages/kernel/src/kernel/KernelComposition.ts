// src/kernel/KernelComposition.ts
import { LifecycleManager } from '../lifecycle/LifecycleManager';
import { ServiceRegistry } from '../services/ServiceRegistry';
import { DependencyGraph } from '../dependency/graph/DependencyGraph';
import { ResolverPipeline } from '../dependency/resolver/ResolverPipeline';
import { KernelEvents } from './KernelEvents';
import { KernelDiagnostics } from './KernelDiagnostics';
import { ConfigurationManager } from '../index';
import { IConfigurationManager as IConfigurationManagerToken } from '@aurora/contracts/services/IConfigurationManager';

/**
 * Internal class that wires together all kernel subsystems.
 * It is not exported; EngineKernel consumes it.
 */
export class KernelComposition {
  public readonly lifecycle: LifecycleManager;
  public readonly registry: ServiceRegistry;
  public readonly configurationManager: ConfigurationManager;
  public readonly graph: DependencyGraph;
  public readonly resolver: ResolverPipeline;
  public readonly events: KernelEvents;
  public readonly diagnostics: KernelDiagnostics;

  constructor() {
    // 1. Lifecycle
    this.lifecycle = new LifecycleManager();
    // 2. Service Registry (aware of lifecycle)
    this.registry = new ServiceRegistry(this.lifecycle);
    // 3. Configuration Manager (standalone instance)
    this.configurationManager = new ConfigurationManager();
    // 4. Register ConfigurationManager singleton in the registry
    this.registry.register(IConfigurationManagerToken, this.configurationManager);
    // 5. Register hook to load configuration before initialization
    this.lifecycle.on('BeforeInitialize', async () => {
      await this.configurationManager.load();
    });
    // 6. Dependency Graph (empty for now)
    this.graph = new DependencyGraph({
      nodes: new Map(),
      edges: new Map(),
      tokenToNodeId: new Map(),
      outgoingAdjacency: new Map(),
      incomingAdjacency: new Map()
    });
    // 7. Resolver pipeline (post‑bootstrap only)
    this.resolver = new ResolverPipeline(this.graph, this.registry);
    // 8. Kernel events façade
    this.events = new KernelEvents(this.lifecycle, this.resolver);
    // 9. Diagnostics aggregate, now aware of configuration manager
    this.diagnostics = new KernelDiagnostics(this.lifecycle, this.registry, this.graph, this.resolver, this.configurationManager);
  }
}
