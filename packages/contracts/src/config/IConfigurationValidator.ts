// packages/contracts/src/config/IConfigurationValidator.ts

import { IConfigurationSnapshot } from './IConfigurationSnapshot';
import { IConfigurationSchema } from './IConfigurationSchema';

/**
 * Service that validates a configuration snapshot against a schema.
 * Should throw on validation errors.
 */
export interface IConfigurationValidator {
  /**
   * Validate the given snapshot with the provided schema.
   * @throws ConfigurationValidationError on failure.
   */
  validate(snapshot: IConfigurationSnapshot, schema: IConfigurationSchema): void;
}
