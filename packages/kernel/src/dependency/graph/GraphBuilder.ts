import {
  GraphBuildResult,
  ProviderDefinition,
  IDependencyNode,
  IDependencyEdge,
} from '@aurora/contracts';
import { GraphValidator, TokenIdGenerator } from '../validation/GraphValidator';
import { DependencyNode } from './DependencyNode';
import { DependencyEdge } from './DependencyEdge';
import { DependencyGraph } from './DependencyGraph';

export class GraphBuilder {
  private readonly _providers: ProviderDefinition<any>[] = [];

  public addProvider(provider: ProviderDefinition<any>): this {
    if (provider && provider.token) {
      this._providers.push(provider);
    }
    return this;
  }

  public addProviders(providers: Iterable<ProviderDefinition<any>>): this {
    for (const provider of providers) {
      this.addProvider(provider);
    }
    return this;
  }

  public build(): GraphBuildResult {
    // 1. Run validation
    const validationResult = GraphValidator.validate(this._providers);
    if (!validationResult.isValid) {
      return {
        success: false,
        validationResult,
      };
    }

    const providerMap = new Map<any, ProviderDefinition<any>>();
    for (const p of this._providers) {
      providerMap.set(p.token, p);
    }

    const idGen = new TokenIdGenerator();
    const nodes = new Map<string, IDependencyNode>();
    const edges = new Map<string, IDependencyEdge>();
    const tokenToNodeId = new Map<any, string>();
    const outgoingAdjacency = new Map<string, Set<string>>();
    const incomingAdjacency = new Map<string, Set<string>>();

    // Establish mapping from token to unique node IDs
    for (const provider of providerMap.values()) {
      const id = idGen.getId(provider.token);
      tokenToNodeId.set(provider.token, id);
      outgoingAdjacency.set(id, new Set<string>());
      incomingAdjacency.set(id, new Set<string>());
    }

    // Keep temporary tracking of incoming/outgoing edge IDs per node
    const incomingEdgeIds = new Map<string, Set<string>>();
    const outgoingEdgeIds = new Map<string, Set<string>>();

    for (const id of tokenToNodeId.values()) {
      incomingEdgeIds.set(id, new Set<string>());
      outgoingEdgeIds.set(id, new Set<string>());
    }

    // 2. Build edges and adjacencies
    for (const provider of providerMap.values()) {
      const fromId = tokenToNodeId.get(provider.token)!;
      const deps = provider.dependencies || [];

      for (const dep of deps) {
        const depToken = dep.token;
        // If the dependency is optional and has no provider, skip creating node/edge relationships
        if (!providerMap.has(depToken)) {
          continue;
        }

        const toId = tokenToNodeId.get(depToken)!;
        const edgeId = `${fromId}->${toId}`;

        // Create the edge
        const edge = new DependencyEdge({
          id: edgeId,
          fromNodeId: fromId,
          toNodeId: toId,
          descriptor: dep,
        });
        edges.set(edgeId, edge);

        // Record outgoing relationships for the consumer node
        outgoingEdgeIds.get(fromId)!.add(edgeId);
        outgoingAdjacency.get(fromId)!.add(toId);

        // Record incoming relationships for the dependency node
        incomingEdgeIds.get(toId)!.add(edgeId);
        incomingAdjacency.get(toId)!.add(fromId);
      }
    }

    // 3. Instantiate immutable DependencyNodes
    for (const provider of providerMap.values()) {
      const id = tokenToNodeId.get(provider.token)!;
      const node = new DependencyNode({
        id,
        token: provider.token,
        provider,
        lifetime: provider.lifetime,
        metadata: provider.metadata,
        dependencies: provider.dependencies || [],
        incomingEdgeIds: incomingEdgeIds.get(id)!,
        outgoingEdgeIds: outgoingEdgeIds.get(id)!,
      });
      nodes.set(id, node);
    }

    // 4. Create final graph
    const graph = new DependencyGraph({
      nodes,
      edges,
      tokenToNodeId,
      outgoingAdjacency,
      incomingAdjacency,
    });

    return {
      success: true,
      graph,
      validationResult,
    };
  }
}
