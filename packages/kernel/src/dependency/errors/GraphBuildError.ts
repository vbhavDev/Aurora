import { DependencyError } from '../errors';

export class GraphBuildError extends DependencyError {
  constructor(message: string) {
    super(message);
  }
}
