import { ServiceToken } from '../services/ServiceToken';
import { InjectionToken } from './InjectionToken';

/**
 * A type representing a valid identifier for a dependency.
 * It can be a ServiceToken, an InjectionToken, or a class constructor.
 */
export type InjectionIdentifier<T = any> =
  | ServiceToken<T>
  | InjectionToken<T>
  | (new (...args: any[]) => T);

/**
 * Describes a dependency requirement for a service instance or factory.
 * Contains metadata describing options like lazy loading, optional dependencies,
 * collections of dependencies, and other custom extensible flags.
 */
export interface DependencyDescriptor {
  /**
   * The injection token or class constructor that identifies the dependency.
   */
  readonly token: InjectionIdentifier<any>;

  /**
   * Indicates if the dependency is optional.
   * If true, resolution failures should result in `undefined` rather than throwing errors.
   */
  readonly optional?: boolean;

  /**
   * Indicates if the dependency should be loaded lazily (e.g. wrapped in a proxy or getter).
   */
  readonly lazy?: boolean;

  /**
   * Indicates if the dependency resolves to a collection of all services matching the token.
   */
  readonly collection?: boolean;

  /**
   * Extensible custom future flag properties.
   */
  readonly [key: string]: any;
}
