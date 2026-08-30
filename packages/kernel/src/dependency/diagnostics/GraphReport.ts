import { IDependencyGraph, GraphValidationResult } from '@aurora/contracts';
import { GraphDiagnostics } from '../graph/GraphDiagnostics';
import { DependencyPathFormatter } from './DependencyPathFormatter';

export class GraphReport {
  /**
   * Generates a detailed, developer-friendly text report summarizing the dependency graph structure and analysis.
   */
  public static generate(
    graph: IDependencyGraph,
    validationResult?: GraphValidationResult
  ): string {
    const data = GraphDiagnostics.collect(graph);
    const lines: string[] = [];

    lines.push('=== Aurora Dependency Graph Diagnostics Report ===');
    lines.push(`Total Providers: ${data.totalProviders}`);
    lines.push(`Total Edges:     ${data.totalEdges}`);
    lines.push(`Root Providers:  [${data.rootProviderIds.join(', ')}]`);
    lines.push(`Leaf Providers:  [${data.leafProviderIds.join(', ')}]`);

    if (data.longestDependencyChain.length > 0) {
      lines.push(`Longest Dependency Chain: ${data.longestDependencyChain.join(' -> ')}`);
    } else {
      lines.push('Longest Dependency Chain: N/A (Graph contains cycles or is empty)');
    }

    lines.push(`Disconnected Components Count: ${data.disconnectedComponents.length}`);
    for (let i = 0; i < data.disconnectedComponents.length; i++) {
      const comp = data.disconnectedComponents[i];
      lines.push(`  Component #${i + 1}: [${comp.nodeIds.join(', ')}]`);
    }

    lines.push('Lifetimes Count:');
    for (const [lifetime, count] of data.lifetimesCount) {
      lines.push(`  ${lifetime}: ${count}`);
    }

    if (graph.containsCycle()) {
      lines.push('!!! CYCLES DETECTED !!!');
      const cycles = graph.getCycles();
      for (let i = 0; i < cycles.length; i++) {
        lines.push(`  Cycle #${i + 1}: ${DependencyPathFormatter.format(cycles[i])}`);
      }
    } else {
      lines.push('Cycles: None detected');
    }

    if (validationResult) {
      lines.push(`Validation Status: ${validationResult.isValid ? 'VALID' : 'INVALID'}`);
      if (!validationResult.isValid) {
        lines.push('Validation Errors:');
        for (const err of validationResult.errors) {
          lines.push(`  - [${err.type.toUpperCase()}] ${err.message}`);
        }
      }
    }

    return lines.join('\n');
  }
}
