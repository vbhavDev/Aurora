/**
 * A strongly-typed token used to register and lookup services in the Service Registry.
 * The type parameter T represents the interface or class type of the service.
 */
export class ServiceToken<T> {
  constructor(public readonly name: string) {}

  /**
   * Phantom property to enforce compile-time type safety.
   * This is never instantiated at runtime.
   */
  private readonly _brand!: T;
}
