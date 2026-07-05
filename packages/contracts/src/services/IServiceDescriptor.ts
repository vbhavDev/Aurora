import { ServiceToken } from './ServiceToken';

/**
 * A type representing a valid identifier for a service.
 * It can be a ServiceToken<T> or a constructor function of a class.
 */
export type ServiceIdentifier<T> = ServiceToken<T> | (new (...args: any[]) => T);

/**
 * Represents the descriptor metadata maintained for each registered service.
 */
export interface IServiceDescriptor<T> {
  /**
   * The unique service identifier (Token or Constructor).
   */
  readonly id: ServiceIdentifier<T>;

  /**
   * The human-readable name of the service.
   */
  readonly name: string;

  /**
   * The concrete instance of the service.
   */
  readonly instance: T;

  /**
   * The timestamp of registration in milliseconds since Epoch.
   */
  readonly registrationTimestamp: number;

  /**
   * The monotonically increasing order of registration in the registry.
   */
  readonly registrationOrder: number;

  /**
   * Indicates whether the service is a singleton instance.
   */
  readonly singleton: boolean;

  /**
   * Optional list of categorization tags.
   */
  readonly tags?: string[];

  /**
   * Optional version of the service.
   */
  readonly version?: string;

  /**
   * Optional scope metadata (e.g. for ownership tracking).
   */
  readonly scope?: {
    readonly owner?: string;
    readonly module?: string;
    readonly plugin?: string;
    readonly workspace?: string;
  };
}
