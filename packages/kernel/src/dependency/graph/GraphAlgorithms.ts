import { IDependencyNode, DependencyPath } from '@aurora/contracts';

/**
 * Reusable read-only traversal and graph algorithms.
 * None of these algorithms mutate the graph.
 */
export class GraphAlgorithms {
  /**
   * Breadth First Search (BFS) starting from a node.
   */
  public static bfs(
    startId: string,
    outgoingAdjacency: ReadonlyMap<string, ReadonlySet<string>>,
    visit: (nodeId: string) => void | boolean
  ): void {
    const visited = new Set<string>();
    const queue: string[] = [startId];
    visited.add(startId);

    while (queue.length > 0) {
      const current = queue.shift()!;
      const shouldStop = visit(current);
      if (shouldStop === true) {
        return;
      }

      const neighbors = outgoingAdjacency.get(current) || new Set<string>();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
  }

  /**
   * Depth First Search (DFS) starting from a node.
   */
  public static dfs(
    startId: string,
    outgoingAdjacency: ReadonlyMap<string, ReadonlySet<string>>,
    visit: (nodeId: string) => void | boolean
  ): void {
    const visited = new Set<string>();

    const traverse = (current: string): boolean => {
      visited.add(current);
      const shouldStop = visit(current);
      if (shouldStop === true) {
        return true;
      }

      const neighbors = outgoingAdjacency.get(current) || new Set<string>();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          if (traverse(neighbor)) {
            return true;
          }
        }
      }
      return false;
    };

    traverse(startId);
  }

  /**
   * Finds if a node is reachable from another node.
   */
  public static isReachable(
    fromId: string,
    toId: string,
    outgoingAdjacency: ReadonlyMap<string, ReadonlySet<string>>
  ): boolean {
    let found = false;
    this.bfs(fromId, outgoingAdjacency, (id) => {
      if (id === toId) {
        found = true;
        return true; // Stop BFS
      }
    });
    return found;
  }

  /**
   * Finds the shortest dependency path from one node to another using BFS path tracking.
   * Returns a DependencyPath, or undefined if no path exists.
   */
  public static findShortestPath(
    fromId: string,
    toId: string,
    nodes: ReadonlyMap<string, IDependencyNode>,
    outgoingAdjacency: ReadonlyMap<string, ReadonlySet<string>>
  ): DependencyPath | undefined {
    if (!nodes.has(fromId) || !nodes.has(toId)) {
      return undefined;
    }

    if (fromId === toId) {
      const node = nodes.get(fromId)!;
      return { nodes: [node] };
    }

    const queue: string[] = [fromId];
    const visited = new Set<string>([fromId]);
    const parentMap = new Map<string, string>();

    let found = false;
    while (queue.length > 0) {
      const current = queue.shift()!;
      if (current === toId) {
        found = true;
        break;
      }

      const neighbors = outgoingAdjacency.get(current) || new Set<string>();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          parentMap.set(neighbor, current);
          queue.push(neighbor);
        }
      }
    }

    if (!found) {
      return undefined;
    }

    // Reconstruct path
    const pathIds: string[] = [];
    let curr: string | undefined = toId;
    while (curr) {
      pathIds.push(curr);
      curr = parentMap.get(curr);
    }
    pathIds.reverse();

    const pathNodes = pathIds
      .map((id) => nodes.get(id))
      .filter((n): n is IDependencyNode => !!n);

    return { nodes: pathNodes };
  }
}
