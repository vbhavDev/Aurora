# @aurora/kernel

## Purpose

The non-visual system core coordinating the application/engine lifecycle, service registry, logging, scheduling, and Event Bus routing.

---

## Application Lifecycle Manager

The Lifecycle Manager (`LifecycleManager`) is the central coordinator for the entire engine startup, execution, and shutdown phases. No subsystem or platform adapter in Aurora should initialize itself outside this lifecycle.

### State Machine Diagram

```mermaid
stateDiagram-v2
    [*] --> Created
    Created --> Initializing : initialize()
    Initializing --> Initialized : success
    Initializing --> Failed : error

    Initialized --> Starting : start()
    Starting --> Running : success
    Starting --> Failed : error

    Running --> Stopping : stop()
    Stopping --> Stopped : success
    Stopping --> Failed : error

    Stopped --> Initializing : initialize() (post-stop restart)
    Stopped --> Failed : error

    Failed --> Created : recover()

    Running --> Stopping : shutdown()
    Stopped --> [*] : shutdown()
```

### Engine States

- **Created**: Initial state of the engine. Base configuration and registers are set up.
- **Initializing**: Execution of async tasks preparatory to loading core resources.
- **Initialized**: Engine is ready to start. Core systems are loaded.
- **Starting**: Mounting platform layers, UI windows, and services.
- **Running**: The engine main rendering loop is executing.
- **Stopping**: Graceful teardown of rendering, active processes, and windows.
- **Stopped**: The engine is cleanly stopped.
- **Failed**: A terminal error state entered when any transition throws an exception. No further operations are allowed except an explicit `.recover()`.

---

## Public API

The lifecycle manager exposes a clean, host-agnostic, instance-based API:

- `getState(): LifecycleState` — Returns the current engine state.
- `getContext(): Readonly<LifecycleContext>` — Returns rich, runtime-frozen diagnostics metadata.
- `initialize(): Promise<void>` — Transitions state to `Initialized` (idempotent).
- `start(): Promise<void>` — Transitions state to `Running` (idempotent).
- `stop(): Promise<void>` — Transitions state to `Stopped` (idempotent).
- `shutdown(): Promise<void>` — Stops running loops and cleans up resources (idempotent).
- `recover(): Promise<void>` — Resets state from `Failed` back to `Created` (idempotent).
- `isRunning(): boolean` — Returns true if state is `Running`.
- `canTransitionTo(state: LifecycleState): boolean` — Validates state transition path.
- `getError(): Error | null` — Returns the failure reason if in `Failed` state.
- `on(event: LifecycleEvent, hook: LifecycleHook): () => void` — Registers an async/sync callback hook, preventing duplicates and returning an unsubscribe function.
- `waitFor(state: LifecycleState): Promise<void>` — Returns a promise that resolves when the engine transitions to the specified state, or rejects if it transitions to a Failed state.

---

## Design Features

### 1. Extended Hook Phases & Leak Prevention

For each primary transition, the manager exposes three sequential execution hooks to allow subsystems to register behavior without direct coupling:

- **Before**: Pre-flight checks and preparation (e.g. checking filesystem).
- **During**: Primary workloads (e.g. loading configurations, registering modules).
- **After**: Post-startup notifications (e.g. starting telemetry).

Hooks can be registered dynamically, are guaranteed not to run twice if registered repeatedly, and are safely cleaned up using the returned unsubscribe function.

### 2. Thread-Safe Async Concurrency Lock

Because JavaScript is single-threaded but concurrent via asynchronous execution:

- **Same-type transitions** (e.g. two concurrent `initialize()` calls) share the same active promise. Only one initialize runs; both callers resolve when it finishes.
- **Conflicting transitions** (e.g. calling `stop()` while `initialize()` is running) throw a `LifecycleConcurrencyError` immediately.

The internal shutdown process utilizes a private execution path (`performStop()`) to safely transition the state and execute hooks without triggering or interfering with the public active transition concurrency locks.

### 3. Lifecycle Idempotency

All transition methods enforce a strict idempotency policy. If the engine is already in the target state of an operation, calling the method again is a safe, immediate no-op that resolves the promise successfully without executing hooks or modifying execution counts.

### 4. Diagnostics Context Immutability

The `LifecycleContext` tracks:

- Previous and current states.
- Monotonically increasing `transitionCount` (crucial for debugging hot-reloads and transitions).
- High-precision timestamps of transitions (`created`, `lastTransition`, `initialized`, `started`, `stopped`, `failed`, `recovered`).
- Primary failure reason.

To prevent runtime leakage or state contamination from external modules, `getContext()` returns a deeply cloned and frozen representation of the internal diagnostics context. Any attempts to mutate the fields on the returned snapshot at runtime will throw an exception in strict mode.

### 5. Recovery API (`recover()`)

To prevent corrupt execution paths, once the engine enters the `Failed` state, all standard transitions are locked. Calling `.recover()` resets the engine context to `Created`, clears errors and locks, enabling a clean re-initialization (essential for development tooling, hot reloading, and testing).

---

## Kernel Service Registry

The Kernel Service Registry (`ServiceRegistry`) is the central catalogue of engine services. It provides service registration, lookup, and disposal coordination without resorting to heavy Dependency Injection (DI) runtime weight or decorators.

### Architecture

```mermaid
graph TD
    Registry[ServiceRegistry] -->|holds| Map[Descriptors Map]
    Map -->|indexes| S1[Service 1 Descriptor]
    Map -->|indexes| S2[Service 2 Descriptor]
    Registry -->|integrates| Lifecycle[ILifecycle]

    subgraph Service Descriptor
        ID[ServiceIdentifier]
        Instance[Service Instance]
        Meta[Metadata: timestamp, order, singleton, tags, version, scope]
    end
```

### Public API

The registry exposes a clean, strongly-typed API:

- `register(descriptor: IServiceDescriptor<T>): Promise<void> | void` — Registers a service using a descriptor object.
- `register(id: ServiceIdentifier<T>, instance: T, options?: RegistrationOptions): Promise<void> | void` — Registers a service using a token/class constructor and instance.
- `get(id: ServiceIdentifier<T>): T` — Retrieves the service instance; throws `ServiceNotFoundError` if missing.
- `tryGet(id: ServiceIdentifier<T>): T | undefined` — Safely retrieves the service instance; returns `undefined` if missing.
- `has(id: ServiceIdentifier<T>): boolean` — Checks if a service is registered.
- `unregister(id: ServiceIdentifier<T>): Promise<void>` — Synchronously removes the service from the registry and returns a Promise that resolves when the service's `dispose()` hook completes.
- `getAll(): ReadonlyArray<IServiceDescriptor<any>>` — Returns a frozen, read-only list of all registered descriptors sorted by registration order.
- `dispose(): Promise<void>` — Disposes all registered services sequentially in reverse registration order (LIFO) and clears the registry.

### Core Features

#### 1. Token Strategy and Registration Policy

The registry supports registering services using either a unique `ServiceToken<T>` or class constructors. Explicit `ServiceToken<T>` is the preferred mechanism, as it decouples the interface type from the concrete class, facilitating mock testing, multiple implementations, and host-independent interfaces.
Duplicate identifiers trigger a `ServiceAlreadyRegisteredError` by default.

#### 2. Service Replacement Model

When replacing a service (`allowReplacement: true`), the registry synchronously maps the new service descriptor to ensure it is immediately available for lookup. The replaced service is unregistered and disposed.
If the replaced service has an asynchronous disposal process, the `register()` method returns a `Promise<void>` that the caller can await to guarantee that the old service has completely cleaned up its resources before the caller proceeds. This prevents resource races (e.g. concurrent socket binding or file locking) and avoids unexpected coexistence of two active service instances.

#### 3. Descriptor Immutability

Upon registration, the descriptor metadata (including the `tags` list and the optional `scope` ownership object) is deeply frozen (`Object.freeze`) to prevent runtime tampering. The service instance itself remains mutable and is never frozen. The internal descriptor mapping collections are fully encapsulated and never exposed to the outside.

#### 4. Sequential LIFO Disposal Guarantees

When a service is unregistered, or when the entire registry is disposed:

- **Sequential Execution**: Disposal hooks are executed one by one, awaiting each service's asynchronous cleanup before proceeding to the next.
- **Reverse Registration Order (LIFO)**: Registry-level disposal cleans up services in reverse registration order. This guarantees that dependent services (registered later) are completely shut down before their dependencies (registered earlier) are disposed.
- **Error Propagation**: If one or more services fail to dispose (throw an error or reject the promise), the registry continues disposing all other services to ensure complete teardown, and then propagates the first disposal failure encountered.
- **Deduplication**: Active disposals are tracked and concurrent requests to dispose of the same service return the same active promise.

#### 5. Lifecycle Interaction and Memory Safety

If a lifecycle manager is integrated via the public `ILifecycle` interface:

- **State Blocking**: Service registration is rejected (throwing `InvalidServiceRegistrationError`) if the lifecycle is in `Stopping`, `Stopped`, or `Failed` states.
- **Automatic Teardown**: The registry automatically binds to `Shutdown` and `BeforeStop` lifecycle events to trigger a full registry disposal on engine shutdown.
- **Memory Safety**: Upon registry disposal, all lifecycle event listeners registered by the registry are unsubscribed, ensuring memory is freed even if the registry has a shorter lifetime than the engine lifecycle.

---

---

## Dependency Injection Provider Model

The Dependency Injection Provider Model provides the strongly-typed metadata, lifetime descriptors, and structural validation rules that will govern the future Dependency Injection system. It does _not_ contain resolution or constructor injection logic, acting purely as the descriptive foundation for how services are declared, configured, and validated.

### Architecture

```mermaid
classDiagram
    class IProvider {
        +InjectionIdentifier token
        +ServiceLifetime lifetime
        +DependencyDescriptor[] dependencies
        +ProviderMetadata metadata
    }
    class ValueProvider {
        +any useValue
    }
    class ClassProvider {
        +Constructor useClass
    }
    class FactoryProvider {
        +Function useFactory
    }
    class AliasProvider {
        +InjectionIdentifier useExisting
    }

    IProvider <|-- ValueProvider
    IProvider <|-- ClassProvider
    IProvider <|-- FactoryProvider
    IProvider <|-- AliasProvider
```

### Lifetimes (`ServiceLifetime`)

- **`Singleton`**: A single instance is constructed and shared globally across the container.
- **`Transient`**: A new instance is created every time the dependency is requested.
- **`Scoped`**: Reserved for future scoped request and window/plugin context hierarchies.
- **`Value`**: The provider returns a pre-constructed static value (no instantiation occurs).
- **`Factory`**: The provider delegates instantiation to a custom execution factory function.

### Strong-Typed Tokens (`InjectionToken`)

Instead of prone-to-collision string identifiers, dependency lookup utilizes typed `InjectionToken<T>` classes. These tokens wrap a unique, local runtime Symbol, preventing namespace collision between different sub-systems or third-party plugins while carrying type argument verification down to the compiler.

### Validation Utilities

The model provides strict validation helpers to verify provider registrations before resolving them:

- **`validateToken(token)`**: Ensures the token is a valid `ServiceToken`, `InjectionToken`, or a class constructor. Rejects strings and functions without prototypes.
- **`validateDescriptor(desc)`**: Verifies dependency descriptor structures (correct token, boolean type optional/lazy/collection flags).
- **`validateProvider(provider)`**: Confirms the provider has a valid token, lifetime, exactly one creation strategy (value, factory, class, or alias), and structurally validates all nested dependencies and metadata fields.

---

## Future Integrations

- **Dependency Injection (DI)**: A lightweight, compile-time DI container will layer on top of the Service Registry, using the **Dependency Injection Provider Model** to build dependency graphs, resolve object instances, and enforce lifetimes.
- **Event Bus**: The internal callback observer system in `LifecycleManager` will eventually bridge to the global pub/sub Event Bus to broadcast lifecycle and registry events system-wide.
- **Logging**: Service registration and disposal events will report metrics to the Logger module.
- **Scheduler**: Transition intervals and service registry diagnostics will coordinate with scheduler tasks.
