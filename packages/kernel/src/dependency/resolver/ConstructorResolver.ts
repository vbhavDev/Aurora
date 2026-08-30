import { IDependencyNode } from '@aurora/contracts';
import { IProviderExecutor } from './IProviderExecutor';
import { ResolutionContext } from './ResolutionContext';
import { ResolverPipeline } from './ResolverPipeline';
import { InstanceActivator } from './InstanceActivator';
import { UnsupportedProviderError, ConstructorInjectionError } from '../errors/resolver';

/**
 * Executor for ClassProvider definitions.
 * Resolves all constructor arguments and instantiates the class using the InstanceActivator.
 */
export class ConstructorResolver implements IProviderExecutor {
  constructor(private readonly _activator: InstanceActivator) {}

  public async resolve(
    node: IDependencyNode,
    context: ResolutionContext,
    pipeline: ResolverPipeline
  ): Promise<any> {
    const provider = node.provider;
    if (!('useClass' in provider)) {
      throw new UnsupportedProviderError(
        `Expected a ClassProvider definition for token "${String(node.token)}"`
      );
    }

    try {
      // Resolve all dependencies declared by this provider descriptor
      const resolvedArgs = await Promise.all(
        node.dependencies.map(async (dep) => {
          return pipeline.resolveDependency(dep, context);
        })
      );

      // Delegate class instantiation to the activator
      return this._activator.activate(provider.useClass, resolvedArgs);
    } catch (error: any) {
      if (error instanceof ConstructorInjectionError) {
        throw error;
      }
      throw new ConstructorInjectionError(
        `Failed to resolve constructor dependencies for class "${provider.useClass.name || 'AnonymousClass'}": ${error.message}`,
        error
      );
    }
  }
}
