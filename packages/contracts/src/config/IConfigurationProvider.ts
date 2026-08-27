// packages/contracts/src/config/IConfigurationProvider.ts

/**
 * Provider that loads configuration data from a source.
 * It returns a plain object mapping fully qualified keys to unknown values.
 */
export interface IConfigurationProvider {
  /** The source priority of this provider. */
  readonly source: ConfigurationSource;

  /** Load configuration values. */
  load(): Promise<Record<string, unknown>>;
}

// Export type for source enum used above
export type { ConfigurationSource } from './ConfigurationSource';
