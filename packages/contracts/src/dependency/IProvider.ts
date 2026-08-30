import { ServiceLifetime } from './ServiceLifetime';
import { DependencyDescriptor, InjectionIdentifier } from './DependencyDescriptor';
import { ProviderMetadata } from './ProviderMetadata';

/**
 * Base interface representing a descriptor of how a service should be created in the DI Container.
 * All specialized providers must extend this interface.
 */
export interface IProvider<T = any> {
  /**
   * The injection token or constructor identifying the service interface.
   */
  readonly token: InjectionIdentifier<T>;

  /**
   * The lifetime strategy of the service (Singleton, Transient, Scoped, Value, Factory).
   */
  readonly lifetime: ServiceLifetime;

  /**
   * The list of dependencies declared by this service.
   */
  readonly dependencies: DependencyDescriptor[];

  /**
   * Optional custom metadata fields for diagnostic or selection filtering.
   */
  readonly metadata?: ProviderMetadata;
}

/**
 * Provides a service by returning a static pre-determined value.
 */
export interface ValueProvider<T = any> extends IProvider<T> {
  readonly lifetime: ServiceLifetime.Value;

  /**
   * The static value that will be returned when resolving the token.
   */
  readonly useValue: T;
}

/**
 * Provides a service by executing a factory function.
 */
export interface FactoryProvider<T = any> extends IProvider<T> {
  readonly lifetime:
    | ServiceLifetime.Factory
    | ServiceLifetime.Singleton
    | ServiceLifetime.Transient
    | ServiceLifetime.Scoped;

  /**
   * The factory function that constructs the service instance.
   * Can accept arguments resolved from the container matching the defined `dependencies`.
   */
  readonly useFactory: (...args: any[]) => T;
}

/**
 * Provides a service by instantiating a class constructor.
 */
export interface ClassProvider<T = any> extends IProvider<T> {
  readonly lifetime: ServiceLifetime.Singleton | ServiceLifetime.Transient | ServiceLifetime.Scoped;

  /**
   * The class constructor that will be instantiated to create the service instance.
   */
  readonly useClass: new (...args: any[]) => T;
}

/**
 * Provides a service by aliasing it to an existing service identifier in the container.
 */
export interface AliasProvider<T = any> extends IProvider<T> {
  // Alias providers resolve through existing registrations, their lifetime matches the target service
  readonly lifetime: ServiceLifetime.Singleton | ServiceLifetime.Transient | ServiceLifetime.Scoped;

  /**
   * The existing service identifier to alias to.
   */
  readonly useExisting: InjectionIdentifier<T>;
}

/**
 * A union type of all valid provider definitions.
 */
export type ProviderDefinition<T = any> =
  ValueProvider<T> | FactoryProvider<T> | ClassProvider<T> | AliasProvider<T>;
