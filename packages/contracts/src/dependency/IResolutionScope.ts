import { InjectionIdentifier } from './DependencyDescriptor';

/**
 * Interface defining a slim interface for resolving dependencies.
 * This acts as the minimal boundary exposed to factory functions.
 */
export interface IResolutionScope {
  /**
   * Resolves a dependency dynamically by its injection token or constructor.
   * Returns a promise resolving to the constructed instance.
   */
  resolve<T>(token: InjectionIdentifier<T>): Promise<T>;
}
