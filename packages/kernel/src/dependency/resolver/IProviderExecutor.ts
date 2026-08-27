import { IDependencyNode } from '@aurora/contracts';
import { ResolutionContext } from './ResolutionContext';
import { ResolverPipeline } from './ResolverPipeline';

/**
 * Interface defining a provider-type specific execution block.
 */
export interface IProviderExecutor {
  /**
   * Executes resolution for a specific provider type.
   */
  resolve(
    node: IDependencyNode,
    context: ResolutionContext,
    pipeline: ResolverPipeline
  ): Promise<any>;
}
