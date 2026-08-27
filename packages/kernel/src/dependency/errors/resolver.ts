import { DependencyError } from '../errors';

/**
 * Base error class for all resolver-related exceptions.
 */
export class ResolutionError extends DependencyError {
  public readonly innerError?: Error;

  constructor(message: string, innerError?: Error) {
    super(message);
    this.innerError = innerError;
    if (innerError && innerError.stack) {
      this.stack = `${this.stack}\nCaused by: ${innerError.stack}`;
    }
  }
}

/**
 * Thrown when a provider execution fails.
 */
export class ProviderExecutionError extends ResolutionError {
  constructor(message: string, innerError?: Error) {
    super(message, innerError);
  }
}

/**
 * Thrown when constructor injection fails.
 */
export class ConstructorInjectionError extends ProviderExecutionError {
  constructor(message: string, innerError?: Error) {
    super(message, innerError);
  }
}

/**
 * Thrown when factory execution fails.
 */
export class FactoryExecutionError extends ProviderExecutionError {
  constructor(message: string, innerError?: Error) {
    super(message, innerError);
  }
}

/**
 * Thrown when alias resolution fails.
 */
export class AliasResolutionError extends ProviderExecutionError {
  constructor(message: string, innerError?: Error) {
    super(message, innerError);
  }
}

/**
 * Thrown when singleton instance creation fails.
 */
export class SingletonCreationError extends ResolutionError {
  constructor(message: string, innerError?: Error) {
    super(message, innerError);
  }
}

/**
 * Thrown when dependency resolution fails (e.g. missing dependency).
 */
export class DependencyResolutionError extends ResolutionError {
  constructor(message: string, innerError?: Error) {
    super(message, innerError);
  }
}

/**
 * Thrown when an unsupported provider type is encountered.
 */
export class UnsupportedProviderError extends ResolutionError {
  constructor(message: string, innerError?: Error) {
    super(message, innerError);
  }
}

/**
 * Thrown when collection resolution (collection: true) is requested but unsupported.
 */
export class UnsupportedCollectionResolutionError extends ResolutionError {
  constructor(message: string, innerError?: Error) {
    super(message, innerError);
  }
}

/**
 * Thrown when a stage in the resolution pipeline fails.
 */
export class ResolutionPipelineError extends ResolutionError {
  constructor(message: string, innerError?: Error) {
    super(message, innerError);
  }
}
