import { ServiceToken, InjectionToken, ServiceLifetime } from '@aurora/contracts';
import { InvalidTokenError, ProviderValidationError, InvalidProviderError } from './errors';

/**
 * Validates that the provided value is a valid ServiceToken, InjectionToken, or constructor.
 * Throws InvalidTokenError if validation fails.
 */
export function validateToken(token: any): void {
  if (token === undefined || token === null) {
    throw new InvalidTokenError('Token must be defined');
  }

  if (token instanceof ServiceToken || token instanceof InjectionToken) {
    return;
  }

  if (typeof token === 'function') {
    if (token.prototype) {
      return;
    }
  }

  throw new InvalidTokenError(
    `Invalid token: must be a ServiceToken, InjectionToken, or constructor function. Received: ${typeof token}`
  );
}

/**
 * Validates that the dependency descriptor is structurally valid.
 * Throws ProviderValidationError if validation fails.
 */
export function validateDescriptor(desc: any): void {
  if (!desc || typeof desc !== 'object') {
    throw new ProviderValidationError('Dependency descriptor must be a non-null object');
  }

  if (!('token' in desc)) {
    throw new ProviderValidationError(
      'Dependency descriptor is missing the required "token" field'
    );
  }

  try {
    validateToken(desc.token);
  } catch (err: any) {
    if (err instanceof InvalidTokenError) {
      throw new ProviderValidationError(`Invalid dependency token: ${err.message}`);
    }
    throw err;
  }

  if (desc.optional !== undefined && typeof desc.optional !== 'boolean') {
    throw new ProviderValidationError('Dependency optional flag must be a boolean');
  }

  if (desc.lazy !== undefined && typeof desc.lazy !== 'boolean') {
    throw new ProviderValidationError('Dependency lazy flag must be a boolean');
  }

  if (desc.collection !== undefined && typeof desc.collection !== 'boolean') {
    throw new ProviderValidationError('Dependency collection flag must be a boolean');
  }
}

/**
 * Validates that the provider definition is structurally valid.
 * Throws InvalidProviderError or ProviderValidationError if validation fails.
 */
export function validateProvider(provider: any): void {
  if (!provider || typeof provider !== 'object') {
    throw new InvalidProviderError('Provider must be a non-null object');
  }

  if (!('token' in provider)) {
    throw new InvalidProviderError('Provider is missing the required "token" field');
  }

  try {
    validateToken(provider.token);
  } catch (err: any) {
    if (err instanceof InvalidTokenError) {
      throw new InvalidProviderError(`Invalid provider token: ${err.message}`);
    }
    throw err;
  }

  if (!('lifetime' in provider)) {
    throw new ProviderValidationError('Provider is missing the required "lifetime" field');
  }

  const validLifetimes = Object.values(ServiceLifetime);
  if (!validLifetimes.includes(provider.lifetime)) {
    throw new ProviderValidationError(`Invalid provider lifetime: "${provider.lifetime}"`);
  }

  // Count strategies
  const strategyKeys = ['useValue', 'useFactory', 'useClass', 'useExisting'];
  const activeStrategies = strategyKeys.filter((key) => key in provider);

  if (activeStrategies.length === 0) {
    throw new InvalidProviderError(
      'Provider must specify exactly one creation strategy (useValue, useFactory, useClass, or useExisting)'
    );
  }

  if (activeStrategies.length > 1) {
    throw new InvalidProviderError(
      `Provider specifies multiple creation strategies: [${activeStrategies.join(', ')}]. Exactly one must be specified.`
    );
  }

  // Specific strategy validations
  const strategy = activeStrategies[0];
  if (strategy === 'useValue') {
    if (provider.lifetime !== ServiceLifetime.Value) {
      throw new ProviderValidationError(
        `Value providers must have lifetime "${ServiceLifetime.Value}". Received: "${provider.lifetime}"`
      );
    }
  } else if (strategy === 'useFactory') {
    if (typeof provider.useFactory !== 'function') {
      throw new ProviderValidationError('useFactory strategy must be a function');
    }
  } else if (strategy === 'useClass') {
    if (typeof provider.useClass !== 'function' || !provider.useClass.prototype) {
      throw new ProviderValidationError('useClass strategy must be a class constructor');
    }
    if (
      provider.lifetime === ServiceLifetime.Value ||
      provider.lifetime === ServiceLifetime.Factory
    ) {
      throw new ProviderValidationError(
        `Class providers cannot have lifetime "${provider.lifetime}"`
      );
    }
  } else if (strategy === 'useExisting') {
    try {
      validateToken(provider.useExisting);
    } catch (err: any) {
      if (err instanceof InvalidTokenError) {
        throw new ProviderValidationError(
          `Invalid alias target token (useExisting): ${err.message}`
        );
      }
      throw err;
    }
    if (
      provider.lifetime === ServiceLifetime.Value ||
      provider.lifetime === ServiceLifetime.Factory
    ) {
      throw new ProviderValidationError(
        `Alias providers cannot have lifetime "${provider.lifetime}"`
      );
    }
  }

  // Dependencies validation
  if ('dependencies' in provider) {
    if (!Array.isArray(provider.dependencies)) {
      throw new ProviderValidationError('Provider "dependencies" field must be an array');
    }
    for (let i = 0; i < provider.dependencies.length; i++) {
      try {
        validateDescriptor(provider.dependencies[i]);
      } catch (err: any) {
        if (err instanceof ProviderValidationError) {
          throw new ProviderValidationError(
            `Invalid dependency descriptor at index ${i}: ${err.message}`
          );
        }
        throw err;
      }
    }
  }

  // Metadata validation
  if ('metadata' in provider && provider.metadata !== undefined) {
    const meta = provider.metadata;
    if (meta === null || typeof meta !== 'object') {
      throw new ProviderValidationError('Provider "metadata" field must be a non-null object');
    }
    if ('tags' in meta && meta.tags !== undefined) {
      if (!Array.isArray(meta.tags) || meta.tags.some((tag: any) => typeof tag !== 'string')) {
        throw new ProviderValidationError('Metadata tags must be an array of strings');
      }
    }
    if ('priority' in meta && meta.priority !== undefined && typeof meta.priority !== 'number') {
      throw new ProviderValidationError('Metadata priority must be a number');
    }
    if (
      'experimental' in meta &&
      meta.experimental !== undefined &&
      typeof meta.experimental !== 'boolean'
    ) {
      throw new ProviderValidationError('Metadata experimental flag must be a boolean');
    }
  }
}
