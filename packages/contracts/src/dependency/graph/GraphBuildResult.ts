import { IDependencyGraph } from './IDependencyGraph';
import { GraphValidationResult } from './GraphValidationResult';

export interface GraphBuildResult {
  readonly success: boolean;
  readonly graph?: IDependencyGraph;
  readonly validationResult: GraphValidationResult;
}
