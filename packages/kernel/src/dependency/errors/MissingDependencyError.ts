import { DependencyError } from '../errors';

export class MissingDependencyError extends DependencyError {
  public readonly token: any;
  public readonly dependencyToken: any;

  constructor(message: string, token: any, dependencyToken: any) {
    super(message);
    this.token = token;
    this.dependencyToken = dependencyToken;
  }
}
