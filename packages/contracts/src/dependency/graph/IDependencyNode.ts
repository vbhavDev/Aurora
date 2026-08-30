import { InjectionIdentifier } from '../DependencyDescriptor';
import { ProviderDefinition } from '../IProvider';
import { ServiceLifetime } from '../ServiceLifetime';
import { ProviderMetadata } from '../ProviderMetadata';
import { DependencyDescriptor } from '../DependencyDescriptor';

export interface IDependencyNode {
  readonly id: string;
  readonly token: InjectionIdentifier<any>;
  readonly provider: ProviderDefinition<any>;
  readonly lifetime: ServiceLifetime;
  readonly metadata?: ProviderMetadata;
  readonly dependencies: ReadonlyArray<DependencyDescriptor>;
  readonly incomingEdgeIds: ReadonlySet<string>;

  readonly outgoingEdgeIds: ReadonlySet<string>;
}
