import { IDependencyNode } from '@aurora/contracts';
import { IProviderExecutor } from './IProviderExecutor';
import { ResolutionContext } from './ResolutionContext';
import { ResolverPipeline } from './ResolverPipeline';
import { UnsupportedProviderError, AliasResolutionError } from '../errors/resolver';

/**
 * Executor for AliasProvider definitions.
 * Delegates the resolution to the referenced target provider.
 */
export class AliasResolver implements IProviderExecutor {
  public async resolve(
    node: IDependencyNode,
    context: ResolutionContext,
    pipeline: ResolverPipeline
  ): Promise<any> {
    const provider = node.provider;
    if (!('useExisting' in provider)) {
      throw new UnsupportedProviderError(
        `Expected an AliasProvider definition for token "${String(node.token)}"`
      );
    }

    try {
      // Delegate resolution of the alias target through the pipeline
      return await pipeline.resolve(provider.useExisting, context);
    } catch (error: any) {
      throw new AliasResolutionError(
        `Failed to resolve alias target "${String(provider.useExisting)}" for alias "${String(node.token)}": ${error.message}`,
        error
      );
    }
  }
}
