import { describe, it, expect } from 'vitest';
import { InjectionToken, ServiceLifetime, ProviderDefinition } from '@aurora/contracts';
import {
  GraphBuilder,
  TopologicalSorter,
  GraphDiagnostics,
  GraphReport,
  DependencyPathFormatter,
} from '../src/dependency';

describe('Dependency Graph Foundation', () => {
  describe('Single Node Graph', () => {
    it('should build a single-node graph correctly', () => {
      const provider = {
        token: new InjectionToken<string>('Single'),
        lifetime: ServiceLifetime.Value,
        useValue: 'Hello',
      };

      const result = new GraphBuilder().addProvider(provider).build();
      expect(result.success).toBe(true);
      const graph = result.graph!;

      expect(graph.getProviderCount()).toBe(1);
      expect(graph.getEdgeCount()).toBe(0);

      const roots = graph.getRoots();
      const leaves = graph.getLeaves();
      expect(roots.length).toBe(1);
      expect(leaves.length).toBe(1);
      expect(roots[0].id).toBe('InjectionToken(Single)');
    });
  });

  describe('Linear Graph Topology', () => {
    it('should build and sort A -> B -> C correctly', () => {
      const tokenA = new InjectionToken<any>('A');
      const tokenB = new InjectionToken<any>('B');
      const tokenC = new InjectionToken<any>('C');

      const pA: ProviderDefinition<any> = {
        token: tokenA,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'A',
        dependencies: [{ token: tokenB }],
      };
      const pB: ProviderDefinition<any> = {
        token: tokenB,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'B',
        dependencies: [{ token: tokenC }],
      };
      const pC: ProviderDefinition<any> = {
        token: tokenC,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'C',
      };

      const result = new GraphBuilder().addProviders([pA, pB, pC]).build();
      expect(result.success).toBe(true);
      const graph = result.graph!;

      expect(graph.getProviderCount()).toBe(3);
      expect(graph.getEdgeCount()).toBe(2);

      const roots = graph.getRoots();
      const leaves = graph.getLeaves();
      expect(roots.length).toBe(1); // A has no dependents
      expect(roots[0].id).toBe('InjectionToken(A)');
      expect(leaves.length).toBe(1); // C has no dependencies
      expect(leaves[0].id).toBe('InjectionToken(C)');

      // Topological Sort: C must be resolved first, then B, then A
      const sorted = TopologicalSorter.sort(graph.getNodes(), (graph as any)._outgoingAdjacency);
      expect(sorted).toEqual([tokenC, tokenB, tokenA]);
    });
  });

  describe('Diamond Graph Topology', () => {
    it('should resolve diamond graph dependencies deterministically', () => {
      // A depends on B and C. B depends on D. C depends on D.
      const tokenA = new InjectionToken<any>('A');
      const tokenB = new InjectionToken<any>('B');
      const tokenC = new InjectionToken<any>('C');
      const tokenD = new InjectionToken<any>('D');

      const pA: ProviderDefinition<any> = {
        token: tokenA,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'A',
        dependencies: [{ token: tokenB }, { token: tokenC }],
      };
      const pB: ProviderDefinition<any> = {
        token: tokenB,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'B',
        dependencies: [{ token: tokenD }],
      };
      const pC: ProviderDefinition<any> = {
        token: tokenC,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'C',
        dependencies: [{ token: tokenD }],
      };
      const pD: ProviderDefinition<any> = {
        token: tokenD,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'D',
      };

      const result = new GraphBuilder().addProviders([pA, pB, pC, pD]).build();
      expect(result.success).toBe(true);
      const graph = result.graph!;

      expect(graph.getProviderCount()).toBe(4);
      expect(graph.getEdgeCount()).toBe(4);

      const sorted = TopologicalSorter.sort(graph.getNodes(), (graph as any)._outgoingAdjacency);
      expect(sorted).toEqual([tokenD, tokenC, tokenB, tokenA]);
    });
  });

  describe('Disconnected Graphs', () => {
    it('should identify disconnected components in diagnostics', () => {
      // G1: A -> B
      // G2: C -> D
      const tokenA = new InjectionToken<any>('A');
      const tokenB = new InjectionToken<any>('B');
      const tokenC = new InjectionToken<any>('C');
      const tokenD = new InjectionToken<any>('D');

      const pA: ProviderDefinition<any> = {
        token: tokenA,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'A',
        dependencies: [{ token: tokenB }],
      };
      const pB = { token: tokenB, lifetime: ServiceLifetime.Value, useValue: 'B' };
      const pC: ProviderDefinition<any> = {
        token: tokenC,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'C',
        dependencies: [{ token: tokenD }],
      };
      const pD = { token: tokenD, lifetime: ServiceLifetime.Value, useValue: 'D' };

      const result = new GraphBuilder().addProviders([pA, pB, pC, pD]).build();
      expect(result.success).toBe(true);
      const graph = result.graph!;

      const diag = GraphDiagnostics.collect(graph);
      expect(diag.disconnectedComponents.length).toBe(2);

      const comp1 = diag.disconnectedComponents[0].nodeIds;
      const comp2 = diag.disconnectedComponents[1].nodeIds;
      expect(comp1).toEqual(['InjectionToken(A)', 'InjectionToken(B)']);
      expect(comp2).toEqual(['InjectionToken(C)', 'InjectionToken(D)']);
    });
  });

  describe('Large Scalability Test', () => {
    it('should build a large linear dependency chain without issue', () => {
      const builder = new GraphBuilder();
      const count = 50;
      const tokens: InjectionToken<any>[] = [];

      for (let i = 0; i < count; i++) {
        tokens.push(new InjectionToken<any>(`Node_${i}`));
      }

      for (let i = 0; i < count; i++) {
        const provider: ProviderDefinition<any> = {
          token: tokens[i],
          lifetime: ServiceLifetime.Singleton,
          useFactory: () => `Val_${i}`,
          dependencies: i < count - 1 ? [{ token: tokens[i + 1] }] : [],
        };
        builder.addProvider(provider);
      }

      const result = builder.build();
      expect(result.success).toBe(true);
      expect(result.graph!.getProviderCount()).toBe(50);
      expect(result.graph!.getEdgeCount()).toBe(49);

      const sorted = TopologicalSorter.sort(
        result.graph!.getNodes(),
        (result.graph! as any)._outgoingAdjacency
      );
      expect(sorted.length).toBe(50);
      expect(sorted[0]).toBe(tokens[count - 1]); // The final leaf node in the chain
    });
  });

  describe('Validation Rules & Errors', () => {
    it('should catch self dependencies', () => {
      const tokenA = new InjectionToken<any>('A');
      const pA: ProviderDefinition<any> = {
        token: tokenA,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'A',
        dependencies: [{ token: tokenA }],
      };

      const result = new GraphBuilder().addProvider(pA).build();
      expect(result.success).toBe(false);
      expect(result.validationResult.isValid).toBe(false);

      const err = result.validationResult.errors.find((e) => e.type === 'self_dependency');
      expect(err).toBeDefined();
      expect(err!.message).toContain('depends on itself');
    });

    it('should catch missing dependencies', () => {
      const tokenA = new InjectionToken<any>('A');
      const tokenB = new InjectionToken<any>('B');
      const pA: ProviderDefinition<any> = {
        token: tokenA,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'A',
        dependencies: [{ token: tokenB, optional: false }],
      };

      const result = new GraphBuilder().addProvider(pA).build();
      expect(result.success).toBe(false);
      expect(result.validationResult.isValid).toBe(false);

      const err = result.validationResult.errors.find((e) => e.type === 'missing');
      expect(err).toBeDefined();
      expect(err!.message).toContain('requires missing dependency token');
    });

    it('should ignore optional missing dependencies', () => {
      const tokenA = new InjectionToken<any>('A');
      const tokenB = new InjectionToken<any>('B');
      const pA: ProviderDefinition<any> = {
        token: tokenA,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'A',
        dependencies: [{ token: tokenB, optional: true }],
      };

      const result = new GraphBuilder().addProvider(pA).build();
      expect(result.success).toBe(true);
      expect(result.graph!.getProviderCount()).toBe(1);
      expect(result.graph!.getEdgeCount()).toBe(0);
    });

    it('should catch duplicate provider definitions', () => {
      const tokenA = new InjectionToken<any>('A');
      const pA1 = { token: tokenA, lifetime: ServiceLifetime.Value, useValue: 'A1' };
      const pA2 = { token: tokenA, lifetime: ServiceLifetime.Value, useValue: 'A2' };

      const result = new GraphBuilder().addProviders([pA1, pA2]).build();
      expect(result.success).toBe(false);
      expect(result.validationResult.isValid).toBe(false);

      const err = result.validationResult.errors.find((e) => e.type === 'duplicate_provider');
      expect(err).toBeDefined();
    });

    it('should catch duplicate dependency declarations', () => {
      const tokenA = new InjectionToken<any>('A');
      const tokenB = new InjectionToken<any>('B');
      const pA: ProviderDefinition<any> = {
        token: tokenA,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'A',
        dependencies: [{ token: tokenB }, { token: tokenB }],
      };
      const pB = { token: tokenB, lifetime: ServiceLifetime.Value, useValue: 'B' };

      const result = new GraphBuilder().addProviders([pA, pB]).build();
      expect(result.success).toBe(false);
      expect(result.validationResult.isValid).toBe(false);

      const err = result.validationResult.errors.find((e) => e.type === 'duplicate_dependency');
      expect(err).toBeDefined();
    });
  });

  describe('Cycle Detection', () => {
    it('should identify a single cycle and throw CircularDependencyError on sort', () => {
      const tokenA = new InjectionToken<any>('A');
      const tokenB = new InjectionToken<any>('B');

      const pA: ProviderDefinition<any> = {
        token: tokenA,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'A',
        dependencies: [{ token: tokenB }],
      };
      const pB: ProviderDefinition<any> = {
        token: tokenB,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'B',
        dependencies: [{ token: tokenA }],
      };

      const result = new GraphBuilder().addProviders([pA, pB]).build();
      expect(result.success).toBe(false);
      expect(result.validationResult.isValid).toBe(false);

      const err = result.validationResult.errors.find((e) => e.type === 'circular');
      expect(err).toBeDefined();
      expect(err!.message).toContain('Circular dependency detected');
      expect(err!.path).toBeDefined();

      const formatted = DependencyPathFormatter.format(err!.path!);
      // Deterministically rotated to start with 'A' (lexicographically smaller than B)
      expect(formatted).toBe('InjectionToken(A) -> InjectionToken(B) -> InjectionToken(A)');
    });

    it('should detect multiple independent cycles and report them uniquely', () => {
      // Cycle 1: A -> B -> A
      // Cycle 2: C -> D -> C
      const tokenA = new InjectionToken<any>('A');
      const tokenB = new InjectionToken<any>('B');
      const tokenC = new InjectionToken<any>('C');
      const tokenD = new InjectionToken<any>('D');

      const pA: ProviderDefinition<any> = {
        token: tokenA,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'A',
        dependencies: [{ token: tokenB }],
      };
      const pB: ProviderDefinition<any> = {
        token: tokenB,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'B',
        dependencies: [{ token: tokenA }],
      };
      const pC: ProviderDefinition<any> = {
        token: tokenC,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'C',
        dependencies: [{ token: tokenD }],
      };
      const pD: ProviderDefinition<any> = {
        token: tokenD,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'D',
        dependencies: [{ token: tokenC }],
      };

      const result = new GraphBuilder().addProviders([pA, pB, pC, pD]).build();
      expect(result.success).toBe(false);
      expect(result.validationResult.isValid).toBe(false);

      const circularErrors = result.validationResult.errors.filter((e) => e.type === 'circular');
      expect(circularErrors.length).toBe(2);

      const formattedPaths = circularErrors.map((e) => DependencyPathFormatter.format(e.path!));
      expect(formattedPaths).toContain(
        'InjectionToken(A) -> InjectionToken(B) -> InjectionToken(A)'
      );
      expect(formattedPaths).toContain(
        'InjectionToken(C) -> InjectionToken(D) -> InjectionToken(C)'
      );
    });
  });

  describe('Traversal and Diagnostics Reports', () => {
    it('should find shortest paths and generate detailed reports', () => {
      const tokenA = new InjectionToken<any>('A');
      const tokenB = new InjectionToken<any>('B');
      const tokenC = new InjectionToken<any>('C');

      const pA: ProviderDefinition<any> = {
        token: tokenA,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'A',
        dependencies: [{ token: tokenB }],
      };
      const pB: ProviderDefinition<any> = {
        token: tokenB,
        lifetime: ServiceLifetime.Singleton,
        useFactory: () => 'B',
        dependencies: [{ token: tokenC }],
      };
      const pC = { token: tokenC, lifetime: ServiceLifetime.Value, useValue: 'C' };

      const result = new GraphBuilder().addProviders([pA, pB, pC]).build();
      expect(result.success).toBe(true);
      const graph = result.graph!;

      // Shortest path A -> C
      const path = graph.findPath(tokenA, tokenC);
      expect(path).toBeDefined();
      expect(DependencyPathFormatter.format(path!)).toBe(
        'InjectionToken(A) -> InjectionToken(B) -> InjectionToken(C)'
      );

      // Diagnostics Report
      const report = GraphReport.generate(graph, result.validationResult);
      expect(report).toContain('Aurora Dependency Graph Diagnostics Report');
      expect(report).toContain('Total Providers: 3');
      expect(report).toContain('Total Edges:     2');
      expect(report).toContain(
        'Longest Dependency Chain: InjectionToken(A) -> InjectionToken(B) -> InjectionToken(C)'
      );
      expect(report).toContain('Validation Status: VALID');
    });
  });

  describe('Graph Immutability', () => {
    it('should freeze graph collections and nodes to ensure complete immutability', () => {
      const tokenA = new InjectionToken<any>('A');
      const pA = { token: tokenA, lifetime: ServiceLifetime.Value, useValue: 'A' };

      const result = new GraphBuilder().addProvider(pA).build();
      expect(result.success).toBe(true);
      const graph = result.graph!;

      // Verify node map is frozen
      expect(Object.isFrozen(graph.getNodes())).toBe(true);
      expect(Object.isFrozen(graph.getEdges())).toBe(true);

      // Verify node itself is frozen
      const node = graph.getNode(tokenA)!;
      expect(Object.isFrozen(node)).toBe(true);
      expect(Object.isFrozen(node.incomingEdgeIds)).toBe(true);
      expect(Object.isFrozen(node.outgoingEdgeIds)).toBe(true);
      expect(Object.isFrozen(node.dependencies)).toBe(true);
    });
  });
});
