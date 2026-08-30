/**
 * Base error class for all dependency injection and provider model exceptions.
 */
export class DependencyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when a provider definition has an invalid configuration or type.
 */
export class InvalidProviderError extends DependencyError {
  constructor(message: string) {
    super(message);
  }
}

/**
 * Thrown when a token is invalid (e.g. empty name, invalid type, undefined).
 */
export class InvalidTokenError extends DependencyError {
  constructor(message: string) {
    super(message);
  }
}

/**
 * Thrown when a provider is registered duplicate times in a context where uniqueness is enforced.
 */
export class DuplicateProviderDefinitionError extends DependencyError {
  constructor(message: string) {
    super(message);
  }
}

/**
 * Thrown when a provider or dependency descriptor fails structural validation rules.
 */
export class ProviderValidationError extends DependencyError {
  constructor(message: string) {
    super(message);
  }
}
