import { IDependencyNode } from './IDependencyNode';

export interface DependencyPath {
  readonly nodes: ReadonlyArray<IDependencyNode>;
}
