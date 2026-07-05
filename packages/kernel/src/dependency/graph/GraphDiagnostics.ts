import { IDependencyGraph } from '@aurora/contracts';

export interface ComponentInfo {
  readonly nodeIds: ReadonlyArray<string>;
}

export interface GraphDiagnosticsData {
  readonly totalProviders: number;
  readonly totalEdges: number;
  readonly rootProviderIds: ReadonlyArray<string>;
  readonly leafProviderIds: ReadonlyArray<string>;
  readonly longestDependencyChain: ReadonlyArray<string>;
  readonly disconnectedComponents: ReadonlyArray<ComponentInfo>;
  readonly cyclesCount: number;
  readonly lifetimesCount: ReadonlyMap<string, number>;
}

export class GraphDiagnostics {
  /**
   * Collects all structured diagnostics data from the graph.
   */
  public static collect(graph: IDependencyGraph): GraphDiagnosticsData {
    const nodes = graph.getNodes();

    const roots = graph.getRoots().map((n) => n.id);
    const leaves = graph.getLeaves().map((n) => n.id);

    // Lifetimes count
    const lifetimesCount = new Map<string, number>();
    for (const node of nodes.values()) {
      const count = lifetimesCount.get(node.lifetime) || 0;
      lifetimesCount.set(node.lifetime, count + 1);
    }

    // Longest dependency chain (skip if cycles exist)
    let longestChain: string[] = [];
    if (!graph.containsCycle() && nodes.size > 0) {
      longestChain = Array.from(this.findLongestChain(graph));
    }

    // Disconnected components (connected components treating edges as undirected)
    const disconnectedComponents = this.findConnectedComponents(graph);

    return {
      totalProviders: graph.getProviderCount(),
      totalEdges: graph.getEdgeCount(),
      rootProviderIds: Object.freeze(roots),
      leafProviderIds: Object.freeze(leaves),
      longestDependencyChain: Object.freeze(longestChain),
      disconnectedComponents: Object.freeze(disconnectedComponents),
      cyclesCount: graph.getCycles().length,
      lifetimesCount: Object.freeze(lifetimesCount),
    };
  }

  private static findLongestChain(graph: IDependencyGraph): string[] {
    const nodes = graph.getNodes();
    
    // We need the outgoing adjacency mapping
    const outgoing = new Map<string, Set<string>>();
    for (const node of nodes.values()) {
      outgoing.set(node.id, new Set<string>());
    }
    for (const edge of graph.getEdges().values()) {
      outgoing.get(edge.fromNodeId)?.add(edge.toNodeId);
    }

    const memo = new Map<string, string[]>();

    const dfs = (id: string): string[] => {
      if (memo.has(id)) {
        return memo.get(id)!;
      }
      const neighbors = outgoing.get(id) || new Set<string>();
      if (neighbors.size === 0) {
        return [id];
      }
      let longest: string[] = [];
      for (const neighbor of neighbors) {
        const chain = dfs(neighbor);
        if (chain.length > longest.length) {
          longest = chain;
        }
      }
      const result = [id, ...longest];
      memo.set(id, result);
      return result;
    };

    let longestChain: string[] = [];
    for (const id of nodes.keys()) {
      const chain = dfs(id);
      if (chain.length > longestChain.length) {
        longestChain = chain;
      }
    }
    return longestChain;
  }

  private static findConnectedComponents(graph: IDependencyGraph): ComponentInfo[] {
    const nodes = graph.getNodes();
    const visited = new Set<string>();
    const components: ComponentInfo[] = [];

    // Build undirected adjacency list
    const undirectedAdjacency = new Map<string, Set<string>>();
    for (const nodeId of nodes.keys()) {
      undirectedAdjacency.set(nodeId, new Set<string>());
    }

    for (const edge of graph.getEdges().values()) {
      undirectedAdjacency.get(edge.fromNodeId)?.add(edge.toNodeId);
      undirectedAdjacency.get(edge.toNodeId)?.add(edge.fromNodeId);
    }

    for (const nodeId of nodes.keys()) {
      if (!visited.has(nodeId)) {
        // Run BFS to collect all nodes in this connected component
        const componentNodes: string[] = [];
        const queue: string[] = [nodeId];
        visited.add(nodeId);

        while (queue.length > 0) {
          const current = queue.shift()!;
          componentNodes.push(current);

          const neighbors = undirectedAdjacency.get(current) || new Set<string>();
          for (const neighbor of neighbors) {
            if (!visited.has(neighbor)) {
              visited.add(neighbor);
              queue.push(neighbor);
            }
          }
        }

        components.push({
          nodeIds: Object.freeze(componentNodes.sort()),
        });
      }
    }

    return components;
  }
}
