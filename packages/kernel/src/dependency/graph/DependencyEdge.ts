import { IDependencyEdge, DependencyDescriptor } from '@aurora/contracts';

export class DependencyEdge implements IDependencyEdge {
  public readonly id: string;
  public readonly fromNodeId: string;
  public readonly toNodeId: string;
  public readonly descriptor: DependencyDescriptor;

  constructor(params: {
    id: string;
    fromNodeId: string;
    toNodeId: string;
    descriptor: DependencyDescriptor;
  }) {
    this.id = params.id;
    this.fromNodeId = params.fromNodeId;
    this.toNodeId = params.toNodeId;
    this.descriptor = Object.freeze({ ...params.descriptor });
    Object.freeze(this);
  }
}
