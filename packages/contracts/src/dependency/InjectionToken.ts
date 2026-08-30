/**
 * A strongly-typed token representing a dependency contract in the Dependency Injection system.
 * This class avoids plain strings and prevents namespace/key collisions by utilizing symbols.
 * The type parameter T represents the interface or class type of the resolved service.
 */
export class InjectionToken<T> {
  /**
   * Phantom property to enforce compile-time type safety.
   * This is never instantiated at runtime.
   */
  private readonly _brand!: T;

  /**
   * The unique symbol identifier for the token to guarantee collision safety.
   */
  public readonly symbol: symbol;

  /**
   * Creates an InjectionToken.
   * @param name The debugging name of the token.
   */
  constructor(public readonly name: string) {
    if (!name || typeof name !== 'string' || name.trim() === '') {
      throw new Error('InjectionToken name must be a non-empty string');
    }
    this.symbol = Symbol(name);
  }
}
