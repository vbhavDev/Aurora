import {
  IDependencyGraph,
  IDependencyNode,
  DependencyDescriptor,
  ServiceLifetime,
  InjectionIdentifier,
} from '@aurora/contracts';
import { ResolutionContext } from './ResolutionContext';
import { ResolutionStack } from './ResolutionStack';
import { ResolutionCache } from './ResolutionCache';
import { ResolverEventEmitter } from './ResolverEvents';
import { IProviderExecutor } from './IProviderExecutor';
import {
  DependencyResolutionError,
  UnsupportedCollectionResolutionError,
  UnsupportedProviderError,
} from '../errors/resolver';
import { CircularDependencyError } from '../errors/CircularDependencyError';

/**
 * Orchestrates the staged execution flow of resolving a dependency node.
 */
export class ResolverPipeline {
  constructor(
    private readonly _graph: IDependencyGraph,
    private readonly _cache: ResolutionCache,
    private readonly _events: ResolverEventEmitter,
    private readonly _executors: Map<string, IProviderExecutor>,
    private readonly _stats: {
      totalResolutions: number;
      successfulResolutions: number;
      failedResolutions: number;
      singletonReuseCount: number;
      factoryExecutions: number;
      cacheHits: number;
      cacheMisses: number;
      averageResolveTime: number;
      maxResolveTime: number;
      totalResolveTime: number;
      lastResolutionTimestamp: number;
      maxResolutionDepth: number;
      currentPendingResolutions: number;
      creationOrder: string[];
      resolvedProviders: Set<string>;
    }
  ) {}

  /** Returns an immutable resolver diagnostics snapshot. */
  public getStats(): Readonly<Record<string, unknown>> {
    const { resolvedProviders, creationOrder, ...stats } = this._stats;
    return Object.freeze({
      ...stats,
      creationOrder: Object.freeze([...creationOrder]),
      resolvedProviders: Object.freeze([...resolvedProviders]),
    });
  }

  /** Exposes the resolver event source to the kernel façade without casts. */
  public getEvents(): ResolverEventEmitter {
    return this._events;
  }

  /**
   * Resolves a token to its constructed instance.
   */
  public async resolve<T>(token: InjectionIdentifier<T>, context?: ResolutionContext): Promise<T> {
    const startTime = Date.now();
    this._stats.totalResolutions++;
    this._stats.lastResolutionTimestamp = startTime;

    // 1. Lookup Provider
    const node = this._graph.getNode(token);
    if (!node) {
      const error = new DependencyResolutionError(
        `Token "${typeof token === 'function' ? token.name || 'Class' : String(token)}" is not registered in the dependency graph.`
      );
      this._stats.failedResolutions++;
      // Emit resolution error with a dummy context if none exists yet
      this._events.emit('resolution:error', {
        token,
        error,
        context:
          context ||
          new ResolutionContext({
            provider: {
              token,
              lifetime: ServiceLifetime.Value,
              dependencies: [],
              useValue: undefined,
            },
            rootProvider: {
              token,
              lifetime: ServiceLifetime.Value,
              dependencies: [],
              useValue: undefined,
            },
            depth: 0,
            path: new ResolutionStack([token]),
            timestamp: startTime,
            scope: { resolve: (t: InjectionIdentifier<any>) => this.resolve(t) },
          }),
      });
      throw error;
    }

    const currentContext: ResolutionContext = context
      ? context.withChild(node.provider, token)
      : new ResolutionContext({
          provider: node.provider,
          rootProvider: node.provider,
          depth: 0,
          path: new ResolutionStack([token]),
          timestamp: startTime,
          scope: {
            resolve: (t: InjectionIdentifier<any>): Promise<any> => this.resolve(t, currentContext),
          },
          diagnostics: { ...this._stats },
        });

    if (currentContext.depth > this._stats.maxResolutionDepth) {
      this._stats.maxResolutionDepth = currentContext.depth;
    }

    this._events.emit('resolution:start', { token, context: currentContext });

    try {
      const result = await this.executePipeline(node, currentContext);
      this._stats.successfulResolutions++;

      const duration = Date.now() - startTime;
      this._stats.totalResolveTime += duration;
      if (duration > this._stats.maxResolveTime) {
        this._stats.maxResolveTime = duration;
      }
      this._stats.averageResolveTime =
        this._stats.totalResolveTime / this._stats.successfulResolutions;

      this._events.emit('resolution:success', {
        token,
        instance: result,
        durationMs: duration,
        context: currentContext,
      });

      return result;
    } catch (error: any) {
      this._stats.failedResolutions++;
      this._events.emit('resolution:error', { token, error, context: currentContext });
      throw error;
    }
  }

  /**
   * Resolves a dependency descriptor on behalf of a parent provider.
   */
  public async resolveDependency(
    desc: DependencyDescriptor,
    context: ResolutionContext
  ): Promise<any> {
    this._events.emit('dependency:resolve', { token: desc.token, context });

    // Collection Resolution is NOT supported in this milestone
    if (desc.collection) {
      throw new UnsupportedCollectionResolutionError(
        `Collection resolution is not supported in this milestone (token: "${typeof desc.token === 'function' ? desc.token.name : String(desc.token)}").`
      );
    }

    // Recursion / Cycle detection for active stack
    if (context.path.contains(desc.token)) {
      const pathWithCycle = context.path.push(desc.token);
      throw new CircularDependencyError(
        `Circular dependency detected during dynamic resolution: ${pathWithCycle.toString()}`,
        pathWithCycle as any
      );
    }

    try {
      return await this.resolve(desc.token, context);
    } catch (error: any) {
      if (desc.optional) {
        return undefined;
      }
      throw error;
    }
  }

  /**
   * Runs the core pipeline stages: cache check, pending check, execution, caching.
   */
  private async executePipeline(node: IDependencyNode, context: ResolutionContext): Promise<any> {
    const isSingleton = node.lifetime === ServiceLifetime.Singleton;
    const isValue = node.lifetime === ServiceLifetime.Value;

    // 2. Check Instance Cache
    if ((isSingleton || isValue) && this._cache.hasInstance(node.token)) {
      this._stats.cacheHits++;
      this._stats.singletonReuseCount++;
      const instance = this._cache.getInstance(node.token);
      this._events.emit('cache:hit', { token: node.token, instance, context });
      return instance;
    }

    // 3. Check Pending Resolution Cache
    if (isSingleton) {
      const pendingPromise = this._cache.getPending(node.token);
      if (pendingPromise) {
        this._stats.cacheHits++;
        this._events.emit('cache:hit', { token: node.token, instance: null, context });
        return pendingPromise;
      }
    }

    this._stats.cacheMisses++;
    this._events.emit('cache:miss', { token: node.token, context });

    const executionPromise = (async () => {
      this._stats.currentPendingResolutions++;
      try {
        // 5. Execute Provider
        this._events.emit('provider:execute', { token: node.token, context });

        let executor: IProviderExecutor | undefined;
        const provider = node.provider;

        if ('useValue' in provider) {
          executor = this._executors.get('value');
        } else if ('useClass' in provider) {
          executor = this._executors.get('class');
        } else if ('useFactory' in provider) {
          executor = this._executors.get('factory');
        } else if ('useExisting' in provider) {
          executor = this._executors.get('alias');
        }

        if (!executor) {
          throw new UnsupportedProviderError(
            `Unsupported provider strategy for token "${typeof node.token === 'function' ? node.token.name : String(node.token)}".`
          );
        }

        const instance = await executor.resolve(node, context, this);

        // 6. Track instantiation metrics
        this._stats.creationOrder.push(
          typeof node.token === 'function' ? node.token.name || 'Class' : String(node.token)
        );
        this._stats.resolvedProviders.add(
          typeof node.token === 'function' ? node.token.name || 'Class' : String(node.token)
        );

        this._events.emit('instance:create', {
          token: node.token,
          instance,
          lifetime: node.lifetime,
          context,
        });

        // 7. Store Singleton
        if (isSingleton || isValue) {
          this._cache.setInstance(node.token, instance);
          this._events.emit('singleton:cache', { token: node.token, instance, context });
        }

        return instance;
      } finally {
        this._stats.currentPendingResolutions--;
        if (isSingleton) {
          this._cache.deletePending(node.token);
        }
      }
    })();

    if (isSingleton) {
      this._cache.setPending(node.token, executionPromise);
    }

    try {
      return await executionPromise;
    } catch (error: any) {
      if (isSingleton) {
        this._cache.deletePending(node.token);
      }
      throw error;
    }
  }
}
