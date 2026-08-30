// packages/contracts/src/config/ConfigurationSource.ts

/**
 * Enumeration of configuration source priority levels.
 * Lower numeric values indicate lower precedence; higher values override lower ones.
 */
export enum ConfigurationSource {
  DEFAULT = 1,
  ENVIRONMENT = 2,
  FILE = 3,
  RUNTIME_OVERRIDE = 4,
  USER_SESSION = 5,
}
