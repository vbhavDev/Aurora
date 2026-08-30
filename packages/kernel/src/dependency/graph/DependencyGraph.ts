import {
  IDependencyGraph,
  IDependencyNode,
  IDependencyEdge,
  InjectionIdentifier,
  ServiceLifetime,
  DependencyPath,
} from '@aurora/contracts';
import { GraphAlgorithms } from './GraphAlgorithms';
import { CycleDetector } from './CycleDetector';

export class DependencyGraph implements IDependencyGraph {
  private readonly _nodes: ReadonlyMap<string, IDependencyNode>;
  private readonly _edges: ReadonlyMap<string, IDependencyEdge>;
  private readonly _tokenToNodeId: ReadonlyMap<any, string>;
  private readonly _outgoingAdjacency: ReadonlyMap<string, ReadonlySet<string>>;
  private readonly _incomingAdjacency: ReadonlyMap<string, ReadonlySet<string>>;
  private readonly _cycles: ReadonlyArray<DependencyPath>;

  constructor(params: {
    nodes: Map<string, IDependencyNode>;
    edges: Map<string, IDependencyEdge>;
    tokenToNodeId: Map<any, string>;
    outgoingAdjacency: Map<string, Set<string>>;
    incomingAdjacency: Map<string, Set<string>>;
  }) {
    this._nodes = Object.freeze(new Map(params.nodes));
    this._edges = Object.freeze(new Map(params.edges));
    this._tokenToNodeId = Object.freeze(new Map(params.tokenToNodeId));

    // Freeze adjacencies
    const outAdjacency = new Map<string, ReadonlySet<string>>();
    for (const [k, v] of params.outgoingAdjacency.entries()) {
      outAdjacency.set(k, Object.freeze(new Set(v)));
    }
    this._outgoingAdjacency = Object.freeze(outAdjacency);

    const inAdjacency = new Map<string, ReadonlySet<string>>();
    for (const [k, v] of params.incomingAdjacency.entries()) {
      inAdjacency.set(k, Object.freeze(new Set(v)));
    }
    this._incomingAdjacency = Object.freeze(inAdjacency);

    // Pre-calculate and cache cycles
    this._cycles = Object.freeze(CycleDetector.detectCycles(this._nodes, this._outgoingAdjacency));

    Object.freeze(this);
  }

  public hasNode(token: InjectionIdentifier<any>): boolean {
    return this._tokenToNodeId.has(token);
  }

  public getNode(token: InjectionIdentifier<any>): IDependencyNode | undefined {
    const id = this._tokenToNodeId.get(token);
    if (!id) return undefined;
    return this._nodes.get(id);
  }

  public getNodeById(id: string): IDependencyNode | undefined {
    return this._nodes.get(id);
  }

  public getNodes(): ReadonlyMap<string, IDependencyNode> {
    return this._nodes;
  }

  public getEdges(): ReadonlyMap<string, IDependencyEdge> {
    return this._edges;
  }

  public getDependencies(token: InjectionIdentifier<any>): ReadonlyArray<IDependencyNode> {
    const id = this._tokenToNodeId.get(token);
    if (!id) return [];
    const outgoing = this._outgoingAdjacency.get(id) || new Set<string>();
    return Array.from(outgoing)
      .map((neighborId) => this._nodes.get(neighborId)!)
      .filter(Boolean);
  }

  public getDependents(token: InjectionIdentifier<any>): ReadonlyArray<IDependencyNode> {
    const id = this._tokenToNodeId.get(token);
    if (!id) return [];
    const incoming = this._incomingAdjacency.get(id) || new Set<string>();
    return Array.from(incoming)
      .map((neighborId) => this._nodes.get(neighborId)!)
      .filter(Boolean);
  }

  public findPath(
    fromToken: InjectionIdentifier<any>,
    toToken: InjectionIdentifier<any>
  ): DependencyPath | undefined {
    const fromId = this._tokenToNodeId.get(fromToken);
    const toId = this._tokenToNodeId.get(toToken);
    if (!fromId || !toId) {
      return undefined;
    }
    return GraphAlgorithms.findShortestPath(fromId, toId, this._nodes, this._outgoingAdjacency);
  }

  public containsCycle(): boolean {
    return this._cycles.length > 0;
  }

  public getCycles(): ReadonlyArray<DependencyPath> {
    return this._cycles;
  }

  public getRoots(): ReadonlyArray<IDependencyNode> {
    const roots: IDependencyNode[] = [];
    for (const node of this._nodes.values()) {
      if (node.incomingEdgeIds.size === 0) {
        roots.push(node);
      }
    }
    return Object.freeze(roots);
  }

  public getLeaves(): ReadonlyArray<IDependencyNode> {
    const leaves: IDependencyNode[] = [];
    for (const node of this._nodes.values()) {
      if (node.outgoingEdgeIds.size === 0) {
        leaves.push(node);
      }
    }
    return Object.freeze(leaves);
  }

  public getProviderCount(): number {
    return this._nodes.size;
  }

  public getEdgeCount(): number {
    return this._edges.size;
  }

  public getProvidersByLifetime(lifetime: ServiceLifetime): ReadonlyArray<IDependencyNode> {
    const nodes: IDependencyNode[] = [];
    for (const node of this._nodes.values()) {
      if (node.lifetime === lifetime) {
        nodes.push(node);
      }
    }
    return Object.freeze(nodes);
  }
}
