import { DependencyPath, IDependencyNode } from '@aurora/contracts';

/**
 * Helper class to detect cycles in a dependency graph using 3-color DFS marking
 * and deterministic rotation deduplication.
 */
export class CycleDetector {
  /**
   * Detects all cycles in a set of nodes.
   * Nodes map should map node unique ID to IDependencyNode.
   */
  public static detectCycles(
    nodes: ReadonlyMap<string, IDependencyNode>,
    adjacency: ReadonlyMap<string, ReadonlySet<string>>
  ): ReadonlyArray<DependencyPath> {
    const visited = new Map<string, number>(); // 0: unvisited, 1: visiting (grey), 2: visited (black)
    const cycles: DependencyPath[] = [];
    const stack: string[] = [];

    const dfs = (nodeId: string) => {
      visited.set(nodeId, 1);
      stack.push(nodeId);

      const targets = adjacency.get(nodeId) || new Set<string>();
      for (const targetId of targets) {
        const state = visited.get(targetId) || 0;
        if (state === 1) {
          // Cycle detected!
          const index = stack.indexOf(targetId);
          if (index !== -1) {
            const cycleNodeIds = [...stack.slice(index), targetId];
            const cycleNodes = cycleNodeIds
              .map((id) => nodes.get(id))
              .filter((n): n is IDependencyNode => !!n);
            
            if (cycleNodes.length > 0) {
              cycles.push({ nodes: cycleNodes });
            }
          }
        } else if (state === 0) {
          dfs(targetId);
        }
      }

      stack.pop();
      visited.set(nodeId, 2);
    };

    for (const nodeId of nodes.keys()) {
      if ((visited.get(nodeId) || 0) === 0) {
        dfs(nodeId);
      }
    }

    // Deduplicate and normalize cycles
    const uniqueCycles: DependencyPath[] = [];
    const seenCycleStrings = new Set<string>();

    for (const cycle of cycles) {
      if (cycle.nodes.length < 2) continue;
      
      // The last node is the same as the first node. Remove the repeat for rotation.
      const pathNodes = cycle.nodes.slice(0, -1);
      
      // Find the node with the minimum string ID
      let minIdx = 0;
      for (let i = 1; i < pathNodes.length; i++) {
        if (pathNodes[i].id < pathNodes[minIdx].id) {
          minIdx = i;
        }
      }
      
      // Rotate pathNodes so minIdx is at the start
      const rotated = [...pathNodes.slice(minIdx), ...pathNodes.slice(0, minIdx)];
      // Append the first node at the end to close the cycle representation
      rotated.push(rotated[0]);
      
      const cycleStr = rotated.map((n) => n.id).join('->');
      if (!seenCycleStrings.has(cycleStr)) {
        seenCycleStrings.add(cycleStr);
        uniqueCycles.push({ nodes: rotated });
      }
    }

    return uniqueCycles;
  }
}
