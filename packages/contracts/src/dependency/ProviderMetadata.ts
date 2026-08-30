/**
 * Represents custom metadata associated with a service provider.
 * Used for diagnostics, sandboxing, module grouping, tags, and versions.
 */
export interface ProviderMetadata {
  /**
   * The module namespace that owns this provider.
   */
  readonly module?: string;

  /**
   * The plugin identifier if registered by an extension or plugin.
   */
  readonly plugin?: string;

  /**
   * The version string of the provider.
   */
  readonly version?: string;

  /**
   * Diagnostic tags for categorizing or selecting services.
   */
  readonly tags?: string[];

  /**
   * Priority value used for resolving conflicts or sorting multi-inject instances.
   */
  readonly priority?: number;

  /**
   * Flag indicating whether the provider is experimental.
   */
  readonly experimental?: boolean;

  /**
   * Owner string for resource attribution.
   */
  readonly owner?: string;

  /**
   * Additional custom extensible metadata fields.
   */
  readonly [key: string]: any;
}
