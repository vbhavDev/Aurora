import { IDependencyNode } from '@aurora/contracts';
import { IProviderExecutor } from './IProviderExecutor';
import { ResolutionContext } from './ResolutionContext';
import { ResolverPipeline } from './ResolverPipeline';
import { UnsupportedProviderError, FactoryExecutionError } from '../errors/resolver';

/**
 * Executor for FactoryProvider definitions.
 * Resolves declared dependencies and executes the factory function, passing the ResolutionContext.
 */
export class FactoryResolver implements IProviderExecutor {
  public async resolve(
    node: IDependencyNode,
    context: ResolutionContext,
    pipeline: ResolverPipeline
  ): Promise<any> {
    const provider = node.provider;
    if (!('useFactory' in provider)) {
      throw new UnsupportedProviderError(
        `Expected a FactoryProvider definition for token "${String(node.token)}"`
      );
    }

    try {
      // Resolve all dependencies declared by the factory definition
      const resolvedArgs = await Promise.all(
        node.dependencies.map(async (dep) => {
          return pipeline.resolveDependency(dep, context);
        })
      );

      // Invoke the factory function, passing the ResolutionContext as the first argument,
      // followed by any pre-resolved dependency arguments.
      const result = provider.useFactory(context, ...resolvedArgs);

      // Factory can return a promise or a synchronous value
      return await result;
    } catch (error: any) {
      throw new FactoryExecutionError(
        `Failed to execute factory for token "${String(node.token)}": ${error.message}`,
        error
      );
    }
  }
}
