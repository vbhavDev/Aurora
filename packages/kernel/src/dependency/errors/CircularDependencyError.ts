import { DependencyError } from '../errors';
import type { DependencyPath } from '@aurora/contracts';

export class CircularDependencyError extends DependencyError {
  public readonly path: DependencyPath;

  constructor(message: string, path: DependencyPath) {
    super(message);
    this.path = path;
  }
}
