// src/kernel/KernelComposition.ts
import { LifecycleManager } from '../lifecycle/LifecycleManager';
import { ServiceRegistry } from '../services/ServiceRegistry';
import { GraphBuilder } from '../dependency/graph/GraphBuilder';
import { ResolverPipeline } from '../dependency/resolver/ResolverPipeline';
import { ResolutionCache } from '../dependency/resolver/ResolutionCache';
import { ResolverEventEmitter } from '../dependency/resolver/ResolverEvents';
import { AliasResolver } from '../dependency/resolver/AliasResolver';
import { ConstructorResolver } from '../dependency/resolver/ConstructorResolver';
import { FactoryResolver } from '../dependency/resolver/FactoryResolver';
import { InstanceActivator } from '../dependency/resolver/InstanceActivator';
import { ValueResolver } from '../dependency/resolver/ValueResolver';
import { KernelEvents } from './KernelEvents';
import { KernelDiagnostics } from './KernelDiagnostics';
import { ConfigurationManager } from '../config/ConfigurationManager';
import { EventBus } from '../events/EventBus';
import { KernelLogger } from '../logging/KernelLogger';
import { LogLevel } from '../logging/LogLevel';
import { KernelScheduler } from '../scheduler/KernelScheduler';
import { StateManager } from '../state/StateManager';
import { ModuleLoader } from '../services/ModuleLoader';
import { ResourceManager } from '../services/ResourceManager';
import {
  IConfigurationManager as IConfigurationManagerToken,
  IModuleLoader,
  IResourceManager,
  IDependencyGraph,
  ServiceLifetime,
  ServiceToken,
} from '@aurora/contracts';

// -------------------------------------------------------------------------
// Well-known service tokens for kernel-owned subsystems
// -------------------------------------------------------------------------

/** Retrieve the kernel's EventBus from the ServiceRegistry. */
export const IEventBusToken = new ServiceToken<EventBus>('IEventBus');

/** Retrieve the root KernelLogger from the ServiceRegistry. */
export const ILoggerToken = new ServiceToken<KernelLogger>('ILogger');

/** Retrieve the KernelScheduler from the ServiceRegistry. */
export const ISchedulerToken = new ServiceToken<KernelScheduler>('IScheduler');

/** Retrieve the StateManager from the ServiceRegistry. */
export const IStateManagerToken = new ServiceToken<StateManager>('IStateManager');

/** Retrieve the ModuleLoader from the ServiceRegistry. */
export const IModuleLoaderToken = IModuleLoader;

/** Retrieve the ResourceManager from the ServiceRegistry. */
export const IResourceManagerToken = IResourceManager;

/**
 * Internal class that wires together all kernel subsystems.
 * It is not exported; EngineKernel consumes it.
 */
export class KernelComposition {
  public readonly lifecycle: LifecycleManager;
  public readonly registry: ServiceRegistry;
  public readonly configurationManager: ConfigurationManager;
  public readonly graph: IDependencyGraph;
  public readonly resolver: ResolverPipeline;
  public readonly events: KernelEvents;
  public readonly diagnostics: KernelDiagnostics;

  // New M1 subsystems — accessible to EngineKernel via the composition root
  public readonly eventBus: EventBus;
  public readonly logger: KernelLogger;
  public readonly scheduler: KernelScheduler;
  public readonly stateManager: StateManager;
  public readonly moduleLoader: ModuleLoader;
  public readonly resourceManager: ResourceManager;

  constructor() {
    // 1. Lifecycle
    this.lifecycle = new LifecycleManager();

    // 2. Service Registry (lifecycle-aware)
    this.registry = new ServiceRegistry(this.lifecycle);

    // 3. Configuration Manager
    this.configurationManager = new ConfigurationManager();
    this.registry.register(IConfigurationManagerToken, this.configurationManager);

    // 3b. Module Loader & Resource Manager
    this.moduleLoader = new ModuleLoader();
    this.registry.register(IModuleLoader, this.moduleLoader);

    this.resourceManager = new ResourceManager();
    this.registry.register(IResourceManager, this.resourceManager);

    // 4. EventBus — instantiated early so other subsystems can publish events during bootstrap
    this.eventBus = new EventBus();
    // Note: NOT registered in ServiceRegistry — the EventBus is a kernel primitive
    // whose lifecycle is managed by the composition, not the service registry.
    // It is accessible via the DI graph as a value provider (see step 9).

    // 5. Logger — kernel-wide root logger (namespace: 'kernel')
    this.logger = new KernelLogger('kernel', LogLevel.INFO);
    // Note: NOT in ServiceRegistry for the same reason.

    // 6. Scheduler — disposed by the BeforeStop lifecycle hook (not registry)
    this.scheduler = new KernelScheduler();

    // 7. StateManager — must outlive BeforeStop so hooks can write terminal states
    this.stateManager = new StateManager({
      'kernel.state': 'created',
    });
    // Note: StateManager MUST NOT be in ServiceRegistry — the registry's own BeforeStop
    // hook calls registry.dispose() which would dispose stateManager before our composition
    // hooks can write 'stopping' / 'stopped' states.

    // 8. Lifecycle hooks — load config before init, maintain state, dispose scheduler on stop
    this.lifecycle.on('BeforeInitialize', async () => {
      await this.configurationManager.load();
      this.stateManager.set('kernel.state', 'initializing');
      this.logger.info('Kernel initializing...');
    });

    this.lifecycle.on('AfterInitialize', () => {
      this.stateManager.set('kernel.state', 'initialized');
      this.logger.info('Kernel initialized.');
    });

    this.lifecycle.on('AfterStart', () => {
      this.stateManager.set('kernel.state', 'running');
      this.logger.info('Kernel running.');
    });

    this.lifecycle.on('BeforeStop', () => {
      this.stateManager.set('kernel.state', 'stopping');
      this.logger.info('Kernel stopping...');
      // Cancel all recurring timers before the engine halts
      this.scheduler.dispose();
    });

    this.lifecycle.on('AfterStop', () => {
      this.stateManager.set('kernel.state', 'stopped');
      this.logger.info('Kernel stopped.');
    });

    this.lifecycle.on('Shutdown', () => {
      // Ensure state is 'stopped' even when shutdown() is called directly from running
      this.stateManager.set('kernel.state', 'stopped');
      this.logger.info('Kernel shut down.');
      this.eventBus.dispose();
    });

    this.lifecycle.on('Failed', () => {
      this.stateManager.set('kernel.state', 'failed');
      this.logger.error('Kernel entered failed state.');
    });

    // 9. Dependency Graph — register all kernel-owned singletons as value providers
    const graphBuild = new GraphBuilder()
      .addProvider({
        token: IConfigurationManagerToken,
        lifetime: ServiceLifetime.Value,
        dependencies: [],
        useValue: this.configurationManager,
      })
      .addProvider({
        token: IEventBusToken,
        lifetime: ServiceLifetime.Value,
        dependencies: [],
        useValue: this.eventBus,
      })
      .addProvider({
        token: ILoggerToken,
        lifetime: ServiceLifetime.Value,
        dependencies: [],
        useValue: this.logger,
      })
      .addProvider({
        token: ISchedulerToken,
        lifetime: ServiceLifetime.Value,
        dependencies: [],
        useValue: this.scheduler,
      })
      .addProvider({
        token: IStateManagerToken,
        lifetime: ServiceLifetime.Value,
        dependencies: [],
        useValue: this.stateManager,
      })
      .addProvider({
        token: IModuleLoader,
        lifetime: ServiceLifetime.Value,
        dependencies: [],
        useValue: this.moduleLoader,
      })
      .addProvider({
        token: IResourceManager,
        lifetime: ServiceLifetime.Value,
        dependencies: [],
        useValue: this.resourceManager,
      })
      .build();

    if (!graphBuild.success || !graphBuild.graph) {
      throw new Error('Failed to construct the kernel dependency graph.');
    }
    this.graph = graphBuild.graph;

    // 10. Resolver pipeline
    const resolverEvents = new ResolverEventEmitter();
    this.resolver = new ResolverPipeline(
      this.graph,
      new ResolutionCache(),
      resolverEvents,
      new Map([
        ['alias', new AliasResolver()],
        ['class', new ConstructorResolver(new InstanceActivator())],
        ['factory', new FactoryResolver()],
        ['value', new ValueResolver()],
      ]),
      {
        totalResolutions: 0,
        successfulResolutions: 0,
        failedResolutions: 0,
        singletonReuseCount: 0,
        factoryExecutions: 0,
        cacheHits: 0,
        cacheMisses: 0,
        averageResolveTime: 0,
        maxResolveTime: 0,
        totalResolveTime: 0,
        lastResolutionTimestamp: 0,
        maxResolutionDepth: 0,
        currentPendingResolutions: 0,
        creationOrder: [],
        resolvedProviders: new Set<string>(),
      }
    );

    // 11. Kernel events façade
    this.events = new KernelEvents(this.lifecycle, this.resolver);

    // 12. Diagnostics aggregate
    this.diagnostics = new KernelDiagnostics(
      this.lifecycle,
      this.registry,
      this.graph,
      this.resolver,
      this.configurationManager
    );
  }
}
