# @aurora/contracts

## Purpose

Unified API contracts, types, and interfaces representing foundational Aurora systems.

## Responsibilities

- Define shared abstraction definitions (e.g. `ILogger`, `IEventBus`, `IService`).
- Zero implementation code.
- No direct external dependencies.

## Public API

- `IHost`
- `IEventBus`
- `ILogger`
- `ILifecycle`
- `IPlatformWindow`
- `IDisplay`
- `IRenderBackend`
- `IWindow`
- `IConfiguration`
- `IService`
- `IServiceRegistry`
- `IScheduler`

### Dependency Injection Provider Model

- `ServiceLifetime` — Enum defining `Singleton`, `Transient`, `Scoped`, `Value`, and `Factory` lifetimes.
- `InjectionToken` — Strongly-typed token class utilizing symbols for collision avoidance.
- `DependencyDescriptor` — Represents a dependency's token, optional/lazy flags, and collections.
- `ProviderMetadata` — Extensible descriptor metadata (tags, version, priority, etc.).
- `IProvider` / `ValueProvider` / `ClassProvider` / `FactoryProvider` / `AliasProvider` — Creation strategies.
