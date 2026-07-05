import { DependencyDescriptor } from '../DependencyDescriptor';

export interface IDependencyEdge {
  readonly id: string;
  readonly fromNodeId: string;
  readonly toNodeId: string;
  readonly descriptor: DependencyDescriptor;
}
