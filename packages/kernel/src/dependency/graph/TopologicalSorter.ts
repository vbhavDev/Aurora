import { InjectionIdentifier, IDependencyNode } from '@aurora/contracts';
import { CycleDetector } from './CycleDetector';
import { CircularDependencyError } from '../errors/CircularDependencyError';

/**
 * Handles stable, deterministic topological sorting of provider graph nodes.
 */
export class TopologicalSorter {
  /**
   * Sorts nodes deterministically using Kahn's algorithm.
   * Throws CircularDependencyError if cycles are present.
   */
  public static sort(
    nodes: ReadonlyMap<string, IDependencyNode>,
    outgoingAdjacency: ReadonlyMap<string, ReadonlySet<string>>
  ): ReadonlyArray<InjectionIdentifier<any>> {
    // 1. Calculate incoming degree for each node
    const inDegreeMap = new Map<string, number>();
    for (const nodeId of nodes.keys()) {
      inDegreeMap.set(nodeId, 0);
    }

    for (const [, targets] of outgoingAdjacency.entries()) {
      for (const targetId of targets) {
        if (inDegreeMap.has(targetId)) {
          inDegreeMap.set(targetId, inDegreeMap.get(targetId)! + 1);
        }
      }
    }

    // 2. Collect roots (in-degree === 0)
    const roots: string[] = [];
    for (const [nodeId, degree] of inDegreeMap.entries()) {
      if (degree === 0) {
        roots.push(nodeId);
      }
    }

    // Sort initial roots lexicographically to ensure stability
    roots.sort();

    const orderedTokens: InjectionIdentifier<any>[] = [];

    // 3. Process roots
    while (roots.length > 0) {
      const u = roots.shift()!;
      const node = nodes.get(u)!;
      orderedTokens.push(node.token);

      const targets = outgoingAdjacency.get(u) || new Set<string>();
      
      // Sort targets lexicographically before decrementing to stabilize processing order
      const sortedTargets = Array.from(targets).sort();

      for (const v of sortedTargets) {
        const nextDegree = inDegreeMap.get(v)! - 1;
        inDegreeMap.set(v, nextDegree);
        if (nextDegree === 0) {
          roots.push(v);
        }
      }

      // Re-sort roots lexicographically to guarantee stable processing order
      roots.sort();
    }

    // 4. If we couldn't visit all nodes, there is at least one cycle
    if (orderedTokens.length < nodes.size) {
      const cycles = CycleDetector.detectCycles(nodes, outgoingAdjacency);
      const primaryCycle = cycles[0] || { nodes: [] };
      throw new CircularDependencyError(
        `Circular dependency detected during topological sort: ${primaryCycle.nodes.map((n) => n.id).join(' -> ')}`,
        primaryCycle
      );
    }

    return Object.freeze(orderedTokens.reverse());
  }
}

