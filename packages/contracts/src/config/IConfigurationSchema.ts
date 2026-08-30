// packages/contracts/src/config/IConfigurationSchema.ts

/**
 * Primitive type identifiers for schema properties.
 */
export type Primitive = 'string' | 'number' | 'boolean' | 'any';

/**
 * Enum definition for a property.
 */
export interface IConfigurationEnum {
  /** Allowed values for the enum. */
  enum: unknown[];
}

/**
 * Declarative schema for a configuration namespace.
 */
export interface IConfigurationSchema {
  /** Optional namespace for the schema (e.g., "renderer"). */
  namespace?: string;

  /** Map of property keys to their type definitions. */
  properties: Record<string, Primitive | IConfigurationSchema | IConfigurationEnum>;

  /** Optional list of required keys. */
  required?: string[];
}
