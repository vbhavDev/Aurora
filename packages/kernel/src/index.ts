import { parseVersion } from '@aurora/shared';
import { ILogger, IConfiguration, IScheduler } from '@aurora/contracts';

export const packageVersion = '0.1.0';

export function getMetadata() {
  const parsed = parseVersion(packageVersion);
  return {
    name: '@aurora/kernel',
    purpose: 'Infrastructure only. Foundational modules including lifecycle, service registry, DI, config, logging, and scheduler.',
    version: packageVersion,
    versionInfo: parsed
  };
}

export {
  LifecycleManager,
  LifecycleError,
  LifecycleTransitionError,
  LifecycleConcurrencyError
} from './lifecycle/LifecycleManager';

export {
  LifecycleState,
  LifecycleEvent,
  LifecycleContext,
  LifecycleHook,
  ILifecycle
} from '@aurora/contracts';

export {
  ServiceRegistry,
  ServiceRegistryError,
  ServiceAlreadyRegisteredError,
  ServiceNotFoundError,
  InvalidServiceRegistrationError
} from './services/ServiceRegistry';

// TODO: Implement Configuration Manager
export class ConfigurationManager implements IConfiguration {
  get(): any {
    return null;
  }
  set() {}
  has() {
    return false;
  }
}

// TODO: Implement Logging Manager
export class Logger implements ILogger {
  debug() {}
  info() {}
  warn() {}
  error() {}
}

// TODO: Implement Scheduler Manager
export class Scheduler implements IScheduler {
  schedule() {
    return () => {};
  }
  delay() {}
}

// Future Infrastructure Modules stubs
// TODO: Implement Dependency Injection Container
// TODO: Implement Module Loader
// TODO: Implement Resource Manager
// TODO: Implement Permission Manager
// TODO: Implement State Manager

export * from './dependency/index';

