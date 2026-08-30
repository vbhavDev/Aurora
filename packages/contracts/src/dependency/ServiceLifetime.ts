/**
 * Defines the lifetime rules for service instances registered within the Dependency Injection system.
 */
export enum ServiceLifetime {
  /**
   * A single instance of the service is created at the first resolution
   * and shared across all subsequent requests/injectors.
   */
  Singleton = 'Singleton',

  /**
   * A new instance of the service is instantiated every time it is injected.
   */
  Transient = 'Transient',

  /**
   * The service is resolved relative to a hierarchical container boundary.
   * Reserved for future scoped request and window/plugin context hierarchies.
   */
  Scoped = 'Scoped',

  /**
   * The provider returns a pre-constructed, static value. No instantiation occurs.
   */
  Value = 'Value',

  /**
   * The provider delegates creation to a custom factory function.
   */
  Factory = 'Factory',
}
