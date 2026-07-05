import {
  IServiceRegistry,
  IServiceDescriptor,
  ServiceIdentifier,
  ServiceToken,
  ILifecycle
} from '@aurora/contracts';

/**
 * Base error class for all Service Registry operations.
 */
export class ServiceRegistryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ServiceRegistryError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when attempting to register a service with an identifier that is already registered.
 */
export class ServiceAlreadyRegisteredError extends ServiceRegistryError {
  constructor(identifier: ServiceIdentifier<any>) {
    const name = getIdentifierName(identifier);
    super(`Service with identifier '${name}' is already registered.`);
    this.name = 'ServiceAlreadyRegisteredError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when looking up or unregistering a service that does not exist.
 */
export class ServiceNotFoundError extends ServiceRegistryError {
  constructor(identifier: ServiceIdentifier<any>) {
    const name = getIdentifierName(identifier);
    super(`Service with identifier '${name}' was not found.`);
    this.name = 'ServiceNotFoundError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when a service registration is invalid, e.g., during registry disposal or incorrect lifecycle states.
 */
export class InvalidServiceRegistrationError extends ServiceRegistryError {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidServiceRegistrationError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Helper function to extract a human-readable name from a service identifier.
 */
function getIdentifierName(identifier: ServiceIdentifier<any>): string {
  if (identifier instanceof ServiceToken) {
    return identifier.name;
  }
  if (typeof identifier === 'function') {
    return identifier.name || 'Constructor';
  }
  return String(identifier);
}

/**
 * Helper function to deeply freeze the descriptor metadata (excluding the service instance itself).
 */
function freezeDescriptor<T>(descriptor: IServiceDescriptor<T>): IServiceDescriptor<T> {
  if (descriptor.tags) {
    Object.freeze(descriptor.tags);
  }
  if (descriptor.scope) {
    Object.freeze(descriptor.scope);
  }
  return Object.freeze({
    id: descriptor.id,
    name: descriptor.name,
    instance: descriptor.instance, // Remain mutable
    registrationTimestamp: descriptor.registrationTimestamp,
    registrationOrder: descriptor.registrationOrder,
    singleton: descriptor.singleton,
    tags: descriptor.tags,
    version: descriptor.version,
    scope: descriptor.scope
  });
}

/**
 * Implementation of the strongly-typed Service Registry for the Aurora Kernel.
 */
export class ServiceRegistry implements IServiceRegistry {
  private readonly _descriptors = new Map<ServiceIdentifier<any>, IServiceDescriptor<any>>();
  private _registrationOrder = 0;
  private _isDisposed = false;
  private readonly _activeDisposals = new Map<ServiceIdentifier<any>, Promise<void>>();
  private readonly _lifecycleListeners: (() => void)[] = [];

  constructor(private readonly lifecycle?: ILifecycle) {
    if (this.lifecycle) {
      // Track event listener unsubscribes to prevent memory leaks on disposal
      this._lifecycleListeners.push(
        this.lifecycle.on('Shutdown', () => this.dispose())
      );
      this._lifecycleListeners.push(
        this.lifecycle.on('BeforeStop', () => this.dispose())
      );
    }
  }

  register<T>(descriptor: IServiceDescriptor<T>): Promise<void> | void;
  register<T>(
    id: ServiceIdentifier<T>,
    instance: T,
    options?: {
      name?: string;
      tags?: string[];
      version?: string;
      singleton?: boolean;
      allowReplacement?: boolean;
      scope?: {
        owner?: string;
        module?: string;
        plugin?: string;
        workspace?: string;
      };
    }
  ): Promise<void> | void;
  register<T>(
    descriptorOrId: IServiceDescriptor<T> | ServiceIdentifier<T>,
    instanceOrUndefined?: T,
    options?: {
      name?: string;
      tags?: string[];
      version?: string;
      singleton?: boolean;
      allowReplacement?: boolean;
      scope?: {
        owner?: string;
        module?: string;
        plugin?: string;
        workspace?: string;
      };
    }
  ): Promise<void> | void {
    if (this._isDisposed) {
      throw new InvalidServiceRegistrationError('Cannot register services on a disposed registry.');
    }

    // Verify lifecycle state if lifecycle is integrated
    if (this.lifecycle) {
      const state = this.lifecycle.getState();
      if (state === 'Stopping' || state === 'Stopped' || state === 'Failed') {
        throw new InvalidServiceRegistrationError(
          `Cannot register service when engine lifecycle is in '${state}' state.`
        );
      }
    }

    let descriptor: IServiceDescriptor<T>;

    if (instanceOrUndefined !== undefined) {
      const id = descriptorOrId as ServiceIdentifier<T>;
      const instance = instanceOrUndefined;
      const name = options?.name || getIdentifierName(id);

      descriptor = {
        id,
        name,
        instance,
        registrationTimestamp: Date.now(),
        registrationOrder: ++this._registrationOrder,
        singleton: options?.singleton ?? true,
        tags: options?.tags,
        version: options?.version,
        scope: options?.scope
      };
    } else {
      const inputDesc = descriptorOrId as IServiceDescriptor<T>;
      descriptor = {
        id: inputDesc.id,
        name: inputDesc.name || getIdentifierName(inputDesc.id),
        instance: inputDesc.instance,
        registrationTimestamp: inputDesc.registrationTimestamp || Date.now(),
        registrationOrder: inputDesc.registrationOrder || ++this._registrationOrder,
        singleton: inputDesc.singleton ?? true,
        tags: inputDesc.tags,
        version: inputDesc.version,
        scope: inputDesc.scope
      };
    }

    let replacementPromise: Promise<void> | void = undefined;

    const existing = this._descriptors.get(descriptor.id);
    if (existing) {
      const allowReplacement = options?.allowReplacement ?? false;
      if (!allowReplacement) {
        throw new ServiceAlreadyRegisteredError(descriptor.id);
      }
      // Synchronously unregister/remove existing service and start disposal
      replacementPromise = this._unregisterInternal(descriptor.id, existing);
    }

    this._descriptors.set(descriptor.id, freezeDescriptor(descriptor));

    return replacementPromise;
  }

  get<T>(id: ServiceIdentifier<T>): T {
    const descriptor = this._descriptors.get(id);
    if (!descriptor) {
      throw new ServiceNotFoundError(id);
    }
    return descriptor.instance;
  }

  tryGet<T>(id: ServiceIdentifier<T>): T | undefined {
    return this._descriptors.get(id)?.instance;
  }

  has<T>(id: ServiceIdentifier<T>): boolean {
    return this._descriptors.has(id);
  }

  async unregister<T>(id: ServiceIdentifier<T>): Promise<void> {
    const descriptor = this._descriptors.get(id);
    if (!descriptor) {
      throw new ServiceNotFoundError(id);
    }

    await this._unregisterInternal(id, descriptor);
  }

  private _unregisterInternal<T>(id: ServiceIdentifier<T>, descriptor: IServiceDescriptor<T>): Promise<void> {
    this._descriptors.delete(id);

    // Return current active disposal promise if one is already running
    const active = this._activeDisposals.get(id);
    if (active) {
      return active;
    }

    const instance = descriptor.instance;
    let disposalPromise = Promise.resolve();

    if (instance && typeof (instance as any).dispose === 'function') {
      try {
        const result = (instance as any).dispose();
        if (result instanceof Promise) {
          disposalPromise = result;
        }
      } catch (err) {
        disposalPromise = Promise.reject(err);
      }
    }

    if (disposalPromise !== Promise.resolve()) {
      this._activeDisposals.set(id, disposalPromise);
      const cleanup = () => {
        this._activeDisposals.delete(id);
      };
      disposalPromise.then(cleanup, cleanup);
    }

    return disposalPromise;
  }

  getAll(): ReadonlyArray<IServiceDescriptor<any>> {
    // Return a deeply frozen and sorted list of already-frozen current service descriptors
    return Object.freeze(
      Array.from(this._descriptors.values())
        .sort((a, b) => a.registrationOrder - b.registrationOrder)
    );
  }

  async dispose(): Promise<void> {
    if (this._isDisposed) {
      return;
    }
    this._isDisposed = true;

    // Unsubscribe from lifecycle events to prevent memory leaks
    for (const unsubscribe of this._lifecycleListeners) {
      unsubscribe();
    }
    this._lifecycleListeners.length = 0;

    // Dispose in reverse order of registration (dependencies first)
    const descriptorsToDispose = Array.from(this._descriptors.values())
      .sort((a, b) => b.registrationOrder - a.registrationOrder);

    this._descriptors.clear();

    let firstError: any = null;

    // Sequential LIFO disposal
    for (const descriptor of descriptorsToDispose) {
      try {
        await this._unregisterInternal(descriptor.id, descriptor);
      } catch (err) {
        if (!firstError) {
          firstError = err;
        }
      }
    }

    // Await all current active disposals as well to be sure
    const remainingActive = Array.from(this._activeDisposals.values());
    if (remainingActive.length > 0) {
      const results = await Promise.allSettled(remainingActive);
      if (!firstError) {
        const rejected = results.find(r => r.status === 'rejected');
        if (rejected) {
          firstError = (rejected as PromiseRejectedResult).reason;
        }
      }
    }

    if (firstError) {
      throw firstError;
    }
  }
}
