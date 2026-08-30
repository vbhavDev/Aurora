import {
  ConfigurationDiagnostics,
  ConfigurationSource,
  IConfigurationManager,
  IConfigurationProvider,
  IConfigurationSchema,
  IConfigurationSnapshot,
} from '@aurora/contracts';
import { ConfigurationSnapshot } from './ConfigurationSnapshot';
import { ConfigurationStore } from './ConfigurationStore';

/** Raised when a configuration value does not satisfy a registered schema. */
export class ConfigurationValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigurationValidationError';
  }
}

/**
 * Platform-independent configuration runtime. Providers supply plain values;
 * this class merges, validates, and publishes immutable snapshots.
 */
export class ConfigurationManager implements IConfigurationManager {
  private readonly store = new ConfigurationStore();
  private readonly providers: Array<{ provider: IConfigurationProvider; order: number }> = [];
  private readonly schemas: IConfigurationSchema[] = [];
  private loadPromise: Promise<IConfigurationSnapshot> | undefined;
  private providerOrder = 0;
  private diagnostics: ConfigurationDiagnostics = Object.freeze({
    snapshotVersion: 0,
    snapshotTimestamp: null,
    checksum: null,
    providerCount: 0,
    schemaCount: 0,
    overrideCount: 0,
    loadCount: 0,
    reloadCount: 0,
    validationDurationMs: 0,
    mergeDurationMs: 0,
  });

  public registerProvider(provider: IConfigurationProvider): void {
    this.providers.push({ provider, order: this.providerOrder++ });
  }

  public registerSchema(schema: IConfigurationSchema): void {
    this.schemas.push(schema);
  }

  public load(): Promise<IConfigurationSnapshot> {
    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loadPromise = this.loadInternal().finally(() => {
      this.loadPromise = undefined;
    });
    return this.loadPromise;
  }

  public getSnapshot(): IConfigurationSnapshot {
    return this.store.getSnapshot();
  }

  public get<T = unknown>(key: string): T | undefined {
    return this.store.getSnapshot().get<T>(key);
  }

  public has(key: string): boolean {
    return this.store.getSnapshot().has(key);
  }

  public getDiagnostics(): ConfigurationDiagnostics {
    return this.diagnostics;
  }

  private async loadInternal(): Promise<IConfigurationSnapshot> {
    const mergeStartedAt = Date.now();
    const merged: Record<string, unknown> = {};
    const orderedProviders = [...this.providers].sort(
      (left, right) => left.provider.source - right.provider.source || left.order - right.order
    );

    for (const { provider } of orderedProviders) {
      Object.assign(merged, await provider.load());
    }
    const mergeDurationMs = Date.now() - mergeStartedAt;

    const snapshot = new ConfigurationSnapshot(merged);
    const validationStartedAt = Date.now();
    for (const schema of this.schemas) {
      this.validate(snapshot, schema);
    }
    const validationDurationMs = Date.now() - validationStartedAt;

    this.store.replace(snapshot);
    const loadCount = this.diagnostics.loadCount + 1;
    this.diagnostics = Object.freeze({
      snapshotVersion: this.diagnostics.snapshotVersion + 1,
      snapshotTimestamp: Date.now(),
      checksum: this.checksum(snapshot.toJSON()),
      providerCount: this.providers.length,
      schemaCount: this.schemas.length,
      overrideCount: this.providers.filter(
        ({ provider }) =>
          provider.source === ConfigurationSource.RUNTIME_OVERRIDE ||
          provider.source === ConfigurationSource.USER_SESSION
      ).length,
      loadCount,
      reloadCount: Math.max(0, loadCount - 1),
      validationDurationMs,
      mergeDurationMs,
    });
    return snapshot;
  }

  private validate(snapshot: IConfigurationSnapshot, schema: IConfigurationSchema): void {
    const prefix = schema.namespace ? `${schema.namespace}.` : '';
    for (const key of schema.required ?? []) {
      if (!snapshot.has(`${prefix}${key}`)) {
        throw new ConfigurationValidationError(
          `Missing required configuration key '${prefix}${key}'.`
        );
      }
    }
    for (const [key, definition] of Object.entries(schema.properties)) {
      const value = snapshot.get(`${prefix}${key}`);
      if (value === undefined) {
        continue;
      }
      if (typeof definition === 'string') {
        if (definition !== 'any' && typeof value !== definition) {
          throw new ConfigurationValidationError(
            `Configuration key '${prefix}${key}' must be a ${definition}.`
          );
        }
      } else if ('enum' in definition) {
        if (!definition.enum.includes(value)) {
          throw new ConfigurationValidationError(
            `Configuration key '${prefix}${key}' is not an allowed value.`
          );
        }
      } else if (typeof value !== 'object' || value === null) {
        throw new ConfigurationValidationError(
          `Configuration key '${prefix}${key}' must be an object.`
        );
      }
    }
  }

  private checksum(values: Record<string, unknown>): string {
    const serialized = JSON.stringify(values, Object.keys(values).sort());
    let hash = 2166136261;
    for (let index = 0; index < serialized.length; index += 1) {
      hash ^= serialized.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
  }
}
