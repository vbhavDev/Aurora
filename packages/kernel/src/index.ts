import { parseVersion } from '@aurora/shared';

export const packageVersion = '0.1.0';

export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/kernel',
    purpose:
      'Infrastructure only. Foundational modules including lifecycle, service registry, DI, config, event bus, logging, scheduler, and state manager.',
    version: packageVersion,
    versionInfo: parsed,
  };
}

// -------------------------------------------------------------------------
// Lifecycle
// -------------------------------------------------------------------------
export {
  LifecycleManager,
  LifecycleError,
  LifecycleTransitionError,
  LifecycleConcurrencyError,
} from './lifecycle/LifecycleManager';

export {
  LifecycleState,
  LifecycleEvent,
  LifecycleContext,
  LifecycleHook,
  ILifecycle,
} from '@aurora/contracts';

// -------------------------------------------------------------------------
// Service Registry
// -------------------------------------------------------------------------
export {
  ServiceRegistry,
  ServiceRegistryError,
  ServiceAlreadyRegisteredError,
  ServiceNotFoundError,
  InvalidServiceRegistrationError,
} from './services/ServiceRegistry';

export { ModuleLoader, ModuleLoadError } from './services/ModuleLoader';

export { ResourceManager, ResourceError } from './services/ResourceManager';

// -------------------------------------------------------------------------
// Configuration
// -------------------------------------------------------------------------
export * from './config';

// -------------------------------------------------------------------------
// Event Bus
// -------------------------------------------------------------------------
export * from './events';

// -------------------------------------------------------------------------
// Logging
// -------------------------------------------------------------------------
export * from './logging';

// -------------------------------------------------------------------------
// Scheduler
// -------------------------------------------------------------------------
export * from './scheduler';

// -------------------------------------------------------------------------
// State Manager
// -------------------------------------------------------------------------
export * from './state';

// -------------------------------------------------------------------------
// Kernel composition root + builder
// -------------------------------------------------------------------------
export * from './kernel/EngineKernel';
export * from './kernel/KernelBuilder';
export * from './kernel/KernelDiagnostics';
export * from './kernel/KernelEvents';
export * from './kernel/KernelComposition';

// -------------------------------------------------------------------------
// Dependency Injection
// -------------------------------------------------------------------------
export * from './dependency/index';
