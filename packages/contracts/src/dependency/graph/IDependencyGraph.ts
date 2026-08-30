import { InjectionIdentifier } from '../DependencyDescriptor';
import { IDependencyNode } from './IDependencyNode';
import { IDependencyEdge } from './IDependencyEdge';
import { ServiceLifetime } from '../ServiceLifetime';
import { DependencyPath } from './DependencyPath';

export interface IDependencyGraph {
  /**
   * Checks if a node with the given token exists in the graph.
   */
  hasNode(token: InjectionIdentifier<any>): boolean;

  /**
   * Retrieves the node for a given token. Returns undefined if not found.
   */
  getNode(token: InjectionIdentifier<any>): IDependencyNode | undefined;

  /**
   * Retrieves the node by its unique string ID. Returns undefined if not found.
   */
  getNodeById(id: string): IDependencyNode | undefined;

  /**
   * Returns a read-only map of all nodes in the graph indexed by their unique string ID.
   */
  getNodes(): ReadonlyMap<string, IDependencyNode>;

  /**
   * Returns a read-only map of all edges in the graph indexed by their unique string ID.
   */
  getEdges(): ReadonlyMap<string, IDependencyEdge>;

  /**
   * Returns the direct dependencies of a given provider token.
   */
  getDependencies(token: InjectionIdentifier<any>): ReadonlyArray<IDependencyNode>;

  /**
   * Returns the direct dependents (consumers) of a given provider token.
   */
  getDependents(token: InjectionIdentifier<any>): ReadonlyArray<IDependencyNode>;

  /**
   * Finds the shortest dependency path from a dependent token to a dependency token.
   * Returns undefined if no path exists.
   */
  findPath(
    fromToken: InjectionIdentifier<any>,
    toToken: InjectionIdentifier<any>
  ): DependencyPath | undefined;

  /**
   * Checks if the graph contains any cycles.
   */
  containsCycle(): boolean;

  /**
   * Returns all independent cycles found in the graph.
   */
  getCycles(): ReadonlyArray<DependencyPath>;

  /**
   * Returns all root nodes (nodes with 0 incoming dependencies).
   */
  getRoots(): ReadonlyArray<IDependencyNode>;

  /**
   * Returns all leaf nodes (nodes with 0 outgoing dependencies).
   */
  getLeaves(): ReadonlyArray<IDependencyNode>;

  /**
   * Returns the total number of provider nodes.
   */
  getProviderCount(): number;

  /**
   * Returns the total number of dependency edges.
   */
  getEdgeCount(): number;

  /**
   * Returns all provider nodes matching the specified lifetime.
   */
  getProvidersByLifetime(lifetime: ServiceLifetime): ReadonlyArray<IDependencyNode>;
}
