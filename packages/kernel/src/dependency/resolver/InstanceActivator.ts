import { ConstructorInjectionError } from '../errors';

/**
 * Responsible for invoking constructors and centralizing object creation.
 * Serves as the future extension point for interception, proxies, decorators, and hot reload.
 */
export class InstanceActivator {
  /**
   * Instantiates a class constructor with pre-resolved arguments.
   */
  public activate<T>(
    clazz: new (...args: any[]) => T,
    args: any[]
  ): T {
    try {
      return new clazz(...args);
    } catch (error: any) {
      throw new ConstructorInjectionError(
        `Failed to instantiate class "${clazz.name || 'AnonymousConstructor'}": ${error.message}`,
        error
      );
    }
  }
}
