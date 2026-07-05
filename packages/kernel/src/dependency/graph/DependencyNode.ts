import {
  IDependencyNode,
  InjectionIdentifier,
  ProviderDefinition,
  ServiceLifetime,
  ProviderMetadata,
  DependencyDescriptor,
} from '@aurora/contracts';

export class DependencyNode implements IDependencyNode {
  public readonly id: string;
  public readonly token: InjectionIdentifier<any>;
  public readonly provider: ProviderDefinition<any>;
  public readonly lifetime: ServiceLifetime;
  public readonly metadata?: ProviderMetadata;
  public readonly dependencies: ReadonlyArray<DependencyDescriptor>;
  public readonly incomingEdgeIds: ReadonlySet<string>;
  public readonly outgoingEdgeIds: ReadonlySet<string>;

  constructor(params: {
    id: string;
    token: InjectionIdentifier<any>;
    provider: ProviderDefinition<any>;
    lifetime: ServiceLifetime;
    metadata?: ProviderMetadata;
    dependencies: DependencyDescriptor[] | ReadonlyArray<DependencyDescriptor>;
    incomingEdgeIds: Set<string> | ReadonlySet<string>;
    outgoingEdgeIds: Set<string> | ReadonlySet<string>;
  }) {
    this.id = params.id;
    this.token = params.token;
    this.provider = params.provider;
    this.lifetime = params.lifetime;
    this.metadata = params.metadata;
    this.dependencies = Object.freeze([...params.dependencies]);
    this.incomingEdgeIds = Object.freeze(new Set(params.incomingEdgeIds));
    this.outgoingEdgeIds = Object.freeze(new Set(params.outgoingEdgeIds));
    Object.freeze(this);
  }
}
