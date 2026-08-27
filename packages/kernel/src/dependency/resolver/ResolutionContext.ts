import { ProviderDefinition, IResolutionScope } from '@aurora/contracts';
import { ResolutionStack } from './ResolutionStack';

/**
 * Immutable context capturing the state of an in-flight dependency resolution request.
 * Passed to executors, factories, and pipeline stages.
 */
export class ResolutionContext {
  /**
   * The current provider being resolved.
   */
  public readonly provider: ProviderDefinition<any>;

  /**
   * The root provider that initiated this resolution chain.
   */
  public readonly rootProvider: ProviderDefinition<any>;

  /**
   * The current depth of the dependency resolution chain (0-based starting from root).
   */
  public readonly depth: number;

  /**
   * The immutable stack representing the current resolution path.
   */
  public readonly path: ResolutionStack;

  /**
   * The timestamp when the root resolution process started.
   */
  public readonly timestamp: number;

  /**
   * Minimal resolution interface exposed to factory functions.
   */
  public readonly scope: IResolutionScope;

  /**
   * Structured diagnostic snapshot info.
   */
  public readonly diagnostics: Readonly<Record<string, any>>;

  constructor(params: {
    provider: ProviderDefinition<any>;
    rootProvider: ProviderDefinition<any>;
    depth: number;
    path: ResolutionStack;
    timestamp: number;
    scope: IResolutionScope;
    diagnostics?: Record<string, any>;
  }) {
    this.provider = params.provider;
    this.rootProvider = params.rootProvider;
    this.depth = params.depth;
    this.path = params.path;
    this.timestamp = params.timestamp;
    this.scope = params.scope;
    this.diagnostics = Object.freeze(params.diagnostics || {});
    Object.freeze(this);
  }

  /**
   * Returns a new child ResolutionContext with incremented depth and updated path.
   */
  public withChild(
    provider: ProviderDefinition<any>,
    token: any
  ): ResolutionContext {
    return new ResolutionContext({
      provider,
      rootProvider: this.rootProvider,
      depth: this.depth + 1,
      path: this.path.push(token),
      timestamp: this.timestamp,
      scope: this.scope,
      diagnostics: this.diagnostics,
    });
  }
}
