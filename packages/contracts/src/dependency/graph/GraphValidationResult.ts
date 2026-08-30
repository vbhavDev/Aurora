import { DependencyPath } from './DependencyPath';

export type GraphValidationErrorType =
  | 'missing'
  | 'duplicate_provider'
  | 'self_dependency'
  | 'circular'
  | 'invalid_token'
  | 'malformed_descriptor'
  | 'duplicate_dependency';

export interface GraphValidationErrorDetail {
  readonly type: GraphValidationErrorType;
  readonly message: string;
  readonly token?: any;
  readonly dependencyToken?: any;
  readonly path?: DependencyPath;
}

export interface GraphValidationResult {
  readonly isValid: boolean;
  readonly errors: ReadonlyArray<GraphValidationErrorDetail>;
}
