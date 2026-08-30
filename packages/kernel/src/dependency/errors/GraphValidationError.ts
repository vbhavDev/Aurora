import { DependencyError } from '../errors';
import { GraphValidationResult } from '@aurora/contracts';

export class GraphValidationError extends DependencyError {
  public readonly validationResult: GraphValidationResult;

  constructor(message: string, validationResult: GraphValidationResult) {
    super(message);
    this.validationResult = validationResult;
  }
}
