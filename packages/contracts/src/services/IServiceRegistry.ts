import { ServiceIdentifier, IServiceDescriptor } from './IServiceDescriptor';

/**
 * The interface for the central catalog of services in the Aurora Kernel.
 */
export interface IServiceRegistry {
  /**
   * Registers a service using a pre-constructed service descriptor.
   */
  register<T>(descriptor: IServiceDescriptor<T>): Promise<void> | void;

  /**
   * Registers a service instance under the specified identifier with optional parameters.
   */
  register<T>(
    id: ServiceIdentifier<T>,
    instance: T,
    options?: {
      name?: string;
      tags?: string[];
      version?: string;
      singleton?: boolean;
      allowReplacement?: boolean;
      scope?: {
        owner?: string;
        module?: string;
        plugin?: string;
        workspace?: string;
      };
    }
  ): Promise<void> | void;

  /**
   * Retrieves the registered service instance matching the identifier.
   * Throws ServiceNotFoundError if the service is not found.
   */
  get<T>(id: ServiceIdentifier<T>): T;

  /**
   * Retrieves the registered service instance matching the identifier,
   * or returns undefined if the service is not found.
   */
  tryGet<T>(id: ServiceIdentifier<T>): T | undefined;

  /**
   * Checks if a service is registered under the specified identifier.
   */
  has<T>(id: ServiceIdentifier<T>): boolean;

  /**
   * Unregisters a service by its identifier and coordinates its disposal.
   * Awaits disposal if the service is asynchronous (IAsyncDisposable).
   * Throws ServiceNotFoundError if the service is not found.
   */
  unregister<T>(id: ServiceIdentifier<T>): Promise<void>;

  /**
   * Returns a read-only list of all registered service descriptors.
   */
  getAll(): ReadonlyArray<IServiceDescriptor<any>>;

  /**
   * Unregisters and disposes of all registered services.
   */
  dispose(): Promise<void>;
}
