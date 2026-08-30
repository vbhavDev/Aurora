import { IDependencyNode } from '@aurora/contracts';
import { IProviderExecutor } from './IProviderExecutor';
import { ResolutionContext } from './ResolutionContext';
import { ResolverPipeline } from './ResolverPipeline';
import { UnsupportedProviderError } from '../errors/resolver';

/**
 * Executor for ValueProvider definitions.
 * Returns the configured static value directly.
 */
export class ValueResolver implements IProviderExecutor {
  public async resolve(
    node: IDependencyNode,
    _context: ResolutionContext,
    _pipeline: ResolverPipeline
  ): Promise<any> {
    const provider = node.provider;
    if (!('useValue' in provider)) {
      throw new UnsupportedProviderError(
        `Expected a ValueProvider definition for token "${String(node.token)}"`
      );
    }
    return provider.useValue;
  }
}
