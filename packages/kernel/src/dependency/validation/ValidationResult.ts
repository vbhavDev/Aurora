import { GraphValidationResult, GraphValidationErrorDetail } from '@aurora/contracts';

export class ValidationResult implements GraphValidationResult {
  public readonly isValid: boolean;
  public readonly errors: ReadonlyArray<GraphValidationErrorDetail>;

  constructor(errors: GraphValidationErrorDetail[]) {
    this.isValid = errors.length === 0;
    this.errors = Object.freeze(errors);
  }

  public static success(): ValidationResult {
    return new ValidationResult([]);
  }

  public static failure(errors: GraphValidationErrorDetail[]): ValidationResult {
    return new ValidationResult(errors);
  }
}
