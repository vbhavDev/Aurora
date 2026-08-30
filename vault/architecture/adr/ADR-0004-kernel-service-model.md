# ADR-0004: Kernel Service Model

## Metadata

| Field            | Value                                                    |
| :--------------- | :------------------------------------------------------- |
| **ADR Number**   | 0004                                                     |
| **Title**        | Kernel Service Model                                     |
| **Status**       | Accepted                                                 |
| **Date**         | 2026-07-05                                               |
| **Author**       | Aurora Architecture Team                                 |
| **Deciders**     | Aurora Core Architecture Team                            |
| **Related ADRs** | ADR-0002 (Kernel Lifecycle), ADR-0003 (Service Registry) |

---

## Context

Aurora is designed as a modular, high-performance, and cross-platform Desktop UI Engine. To support diverse target environments (such as Electron, Tauri, or headless hosts) and prevent architectural degradation over time, the engine requires a clean, decoupled system foundation.

Historically, modular engines have suffered from issues arising from:

- **Ad-hoc global singletons** which create implicit coupling, block test parallelization, and lead to memory leaks.
- **Service locator antipatterns** utilizing untyped string identifiers, introducing runtime errors and preventing compile-time verification.
- **Implicit framework dependencies** that bind engine core logic to specific UI frameworks (e.g. React hooks) or specific runtime platforms (e.g. Electron main process APIs).

To address these challenges, the Aurora Kernel requires a formal, predictable **Kernel Service Model** that enforces explicit service boundaries, guarantees testability, achieves platform/framework independence, and simplifies future extensibility.

---

## Decision

We adopt a three-tier decoupled architecture for the Aurora Kernel Service Model. The model strictly separates engine execution phases, catalog management, and dependency construction:

```mermaid
flowchart TD
    Lifecycle["Lifecycle Manager<br/>(State, Transitions, Synchronization)"]
    ServiceRegistry["Service Registry<br/>(Descriptor Catalog, LIFO Disposal)"]
    DIContainer["Dependency Injection Container<br/>(Future: Graph Resolution)"]
    KernelServices["Kernel Services<br/>(EventBus, Logger, Config, Scheduler)"]

    Lifecycle -->|Coordinates| ServiceRegistry
    DIContainer -->|Resolves & Registers to| ServiceRegistry
    ServiceRegistry -->|Exposes / Catalogues| KernelServices
```

The model separates responsibilities into three distinct, independent components:

### 1. Lifecycle Manager

The Lifecycle Manager (`LifecycleManager` / `ILifecycle`) is the state coordinator of the engine.

- **Responsibilities**: Handles engine state transitions (`Created` -> `Initializing` -> `Initialized` -> `Starting` -> `Running` -> `Stopping` -> `Stopped` -> `Failed`), enforces transition locks, executes asynchronous hook phases (`Before`, `During`, `After`), and coordinates engine recovery/shutdown.
- **Boundaries**: The Lifecycle Manager is entirely unaware of individual service interfaces or dependency graphs. It controls _when_ tasks may run, not _what_ services exist.

### 2. Service Registry

The Service Registry (`ServiceRegistry` / `IServiceRegistry`) acts as the central service catalog.

- **Responsibilities**: Manages explicit registration, safe service lookups, metadata descriptor storage, service replacement, and sequential teardown.
- **Boundaries**: The Service Registry does _not_ instantiate services, resolve constructor signatures, or build dependency graphs. It acts solely as a registry for ready-to-use service instances.

### 3. Dependency Injection (Future Container)

The Dependency Injection (DI) Container will layer on top of the Service Registry.

- **Responsibilities**: Analyzing class constructors, building dependency trees, detecting circular references, constructing object graphs at startup, and registering constructed instances to the Service Registry.
- **Boundaries**: The DI Container does _not_ own service metadata descriptors or replacement policies, which remain encapsulated in the Service Registry.

---

## Rationale

Separating these three concerns aligns with the Single Responsibility Principle and guarantees that:

1. **The Lifecycle Answers**: _"When may something run?"_
2. **The Service Registry Answers**: _"What services exist?"_
3. **Dependency Injection Answers**: _"How are services created?"_

If these concerns were combined, testing would become extremely difficult. By keeping them separate, developers can instantiate a standalone `ServiceRegistry` in unit tests without standing up a mock lifecycle, or run a `LifecycleManager` without loading any services. This keeps the engine core host-independent and highly testable.

---

## Service Tokens

Aurora rejects string identifiers and instead enforces **explicit typed service tokens** (`ServiceToken<T>`).

- **Why String Identifiers Were Rejected**: Strings do not carry generic type information, making lookups prone to casting mistakes and typos. Furthermore, name collisions can easily occur when third-party plugins register services using common names.
- **Why Explicit Tokens Are Preferred**: A `ServiceToken<T>` represents a unique, typed contract. It guarantees that the service instance returned from `registry.get(token)` matches interface `T` at compile time, eliminating runtime type casting. It decouples the contract from the concrete implementation class, enabling easy mock replacement in testing environments.

---

## Service Descriptors

The Service Registry tracks registrations using immutable descriptors (`IServiceDescriptor<T>`).

- **Metadata Immutability**: Upon service registration, the descriptor metadata (including the registration order, timestamp, singleton configuration, tags, and the `scope` configuration) is deeply frozen using `Object.freeze()`. This prevents any runtime tampering or metadata pollution by external modules.
- **Mutable Service Instances**: The service instance itself is _never_ frozen by the registry, allowing it to maintain internal state, sockets, or buffers.
- **Future Scope Ownership**: Descriptors include an optional `scope` ownership metadata object (`owner`, `module`, `plugin`, `workspace`) to support clean visualization, plugin sandboxing, and diagnostics.

---

## Service Lifetime

The Service Registry governs the complete lifecycle of service instances from registration to disposal:

### Registration and Replacement

When a service is registered, the registry checks for duplicate identifiers. If a duplicate identifier is found, it throws `ServiceAlreadyRegisteredError` unless `allowReplacement: true` is set in the options.

- **Safe Replacement Semantics**: When replacing an existing service, the registry synchronously updates the catalog mapping to point to the new service immediately, ensuring all subsequent lookups get the new instance. The replaced service is unregistered and disposed.
- **Resource Conflict Mitigation**: If the old service has an asynchronous disposal process, the `register()` method returns a `Promise<void>` that the caller can await. This guarantees that the old service has fully released its resources (e.g. ports, files) before the caller proceeds.

```mermaid
sequenceDiagram
    autonumber
    participant App as Application Bootstrapper
    participant Registry as ServiceRegistry
    participant Desc as IServiceDescriptor
    participant Instance as Service Instance

    App->>Registry: register(token, instance, options)
    Note over Registry: Validate Lifecycle State<br/>(Reject if stopping/stopped/failed)
    Note over Registry: Check Duplicate Token<br/>(Allow if replacement policy is set)
    Registry->>Desc: Create & deep freeze metadata<br/>(Object.freeze on tags, scope)
    Registry->>Registry: Store in internal catalog
    Registry-->>App: Return Promise | void
```

### Retrieval & Enumeration

Services are looked up synchronously using `get()` (throws if missing) or `tryGet()` (returns `undefined` if missing). `getAll()` returns a frozen, read-only list of all registered descriptors sorted by registration order.

### Sequential LIFO Disposal

Upon unregistration or registry disposal, services are torn down sequentially in reverse registration order (Last-In, First-Out):

- **Teardown Hierarchy**: Services registered later (which typically depend on services registered earlier) are disposed of first.
- **Sequential Awaiting**: Each service's `dispose()` hook (whether synchronous or asynchronous) is fully awaited before proceeding to the next service, preventing concurrent cleanup races.
- **Error Collection**: If a disposal fails, the registry captures the error and continues cleaning up all remaining services. After complete cleanup is attempted, the first disposal failure encountered is propagated.

---

## Future Extensions

The Kernel Service Model is designed to support the following capabilities in future milestones:

- **Scoped and Child Registries**: Instantiating hierarchical registries (e.g., a window-specific registry that inherits core services from the kernel registry but isolates local window services).
- **Plugin-Owned Services**: Sandboxing plugin services so third-party plugins cannot intercept or overwrite core engine services unless explicitly authorized.
- **Diagnostics and Metrics**: Performance tracking measuring the exact startup and disposal duration of each service.
- **Service Graph Visualization**: Generating live dependency charts showing service-to-service communication paths and lifecycle bindings.

---

## Alternatives Considered

### 1. Global Singleton Registry

- **Rejected because**: It prevents running multiple independent engine instances in a single process (essential for testing and running multiple windows/workers) and leads to test state pollution.

### 2. Reflection/Decorator-Based DI

- **Rejected because**: Relying on TypeScript experimental decorators and `reflect-metadata` adds substantial runtime performance overhead, increases bundle size, and restricts host platform portability (since runtime reflection is difficult to optimize in sandboxed environments).

### 3. Service Locator as Primary Architecture

- **Rejected because**: Although the Service Registry acts as a locator underneath, exposing it as the primary way components access dependencies hides their dependency signatures. We prefer constructor injection for application components, reserving the Service Registry as the lower-level foundation.

### 4. Automatic Service Discovery

- **Rejected because**: Implicitly scanning directories to register services introduces magic, increases boot time, complicates tree-shaking, and makes startup execution flow difficult to trace and debug.

---

## Consequences

### Positive

- **Platform Independence**: The entire model is written in pure TypeScript with zero dependencies on React, Electron, Node, or the DOM.
- **High Predictability**: Transition locks, sequential LIFO disposal, and deep metadata freezing eliminate startup and shutdown race conditions.
- **Excellent Testability**: Services can be easily mocked, and registries can be instantiated and discarded per unit test block.

### Tradeoffs

- **Explicit Registration**: Developers must write explicit `ServiceToken` definitions and manually coordinate registrations in boostrappers until the DI Container is built.
- **Design Overhead**: Requires thinking through clear contract boundaries and writing interfaces early in the design cycle.

---

## Future Dependency Resolution

When the Dependency Injection Container is introduced, it will coordinate with the Service Registry as follows:

```mermaid
sequenceDiagram
    autonumber
    participant Client as Application / Plugin
    participant DI as DI Container (Future)
    participant Registry as ServiceRegistry
    participant Service as New Service Instance

    Client->>DI: resolve(DatabaseServiceToken)
    DI->>DI: Analyze constructor dependencies
    DI->>Registry: lookup(ConnectionPoolToken)
    Registry-->>DI: Return ConnectionPool instance
    DI->>Service: Construct DatabaseService(ConnectionPool)
    DI->>Registry: register(DatabaseServiceToken, DatabaseService)
    DI-->>Client: Return DatabaseService instance
```

---

## Design Principles

The Aurora Kernel Service Model is built upon the following engineering tenets:

- **Explicit over Implicit**: No auto-magic loading. Every service registration must be explicitly defined and mapped.
- **Composition over Magic**: Rely on clean object composition and constructor arguments rather than experimental decorators and reflection.
- **Strong Typing**: Enforce strict TypeScript compilation type safety for all tokens, descriptors, registry queries, and lifecycle hooks.
- **Clear Ownership Boundaries**: Decouple the execution phases (Lifecycle), service storage (Registry), and service creation (DI Container).
- **Minimal Public APIs**: Expose only the necessary methods for registering, fetching, and observing lifecycle changes to keep the engine kernel surface minimal and stable.

---

## Conclusion

This Architecture Decision Record establishes the permanent Kernel Service Model for the Aurora engine. Future kernel sub-systems (including the Event Bus, Scheduler, Logger, and Config Manager) must align with this model. Any changes modifying the decoupled boundaries between the Lifecycle, Service Registry, or future DI Container require a formal architectural review and an update to the ADR registry.
