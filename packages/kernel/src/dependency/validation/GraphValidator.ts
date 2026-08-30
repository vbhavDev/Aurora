import type {
  GraphValidationResult,
  GraphValidationErrorDetail,
  ProviderDefinition,
  IDependencyNode,
} from '@aurora/contracts';
import { validateProvider, validateDescriptor, validateToken } from '../validation';
import { ValidationResult } from './ValidationResult';
import { CycleDetector } from '../graph/CycleDetector';

/**
 * Helper to generate unique, deterministic string IDs for injection tokens.
 */
export class TokenIdGenerator {
  private readonly ids = new Map<any, string>();
  private readonly counts = new Map<string, number>();

  public getId(token: any): string {
    if (this.ids.has(token)) {
      return this.ids.get(token)!;
    }

    let base = 'Unknown';
    if (typeof token === 'object' && token !== null) {
      if ('name' in token) {
        base = `${token.constructor.name}(${token.name})`;
      }
    } else if (typeof token === 'function') {
      base = `Class(${token.name || 'Anonymous'})`;
    }

    const count = this.counts.get(base) || 0;
    this.counts.set(base, count + 1);

    const id = count === 0 ? base : `${base}_${count}`;
    this.ids.set(token, id);
    return id;
  }
}

export class GraphValidator {
  /**
   * Performs graph-level validation on a collection of provider definitions.
   * Does not throw; returns a structured validation result.
   */
  public static validate(providers: Iterable<ProviderDefinition<any>>): GraphValidationResult {
    const errors: GraphValidationErrorDetail[] = [];
    const idGen = new TokenIdGenerator();

    const providerMap = new Map<any, ProviderDefinition<any>>();
    const tokenToNodeId = new Map<any, string>();
    const nodeMap = new Map<string, IDependencyNode>();

    // Phase 1: Validate individual providers structurally & check for duplicates
    for (const provider of providers) {
      if (!provider || typeof provider !== 'object') {
        errors.push({
          type: 'invalid_token',
          message: 'Provider definition must be a non-null object',
        });
        continue;
      }

      // Check token validity
      try {
        validateToken(provider.token);
      } catch (err: any) {
        errors.push({
          type: 'invalid_token',
          message: `Provider has an invalid token: ${err.message}`,
          token: provider.token,
        });
        continue;
      }

      // Check individual provider validity
      try {
        validateProvider(provider);
      } catch (err: any) {
        errors.push({
          type: 'invalid_token',
          message: `Provider configuration error: ${err.message}`,
          token: provider.token,
        });
        continue;
      }

      // Check for duplicate provider registrations
      if (providerMap.has(provider.token)) {
        errors.push({
          type: 'duplicate_provider',
          message: `Duplicate provider registered for token: ${idGen.getId(provider.token)}`,
          token: provider.token,
        });
        continue;
      }

      providerMap.set(provider.token, provider);
      const nodeId = idGen.getId(provider.token);
      tokenToNodeId.set(provider.token, nodeId);
    }

    // Phase 2: Create mock nodes for checking dependencies and cycles
    for (const [token, provider] of providerMap.entries()) {
      const nodeId = tokenToNodeId.get(token)!;
      const incoming = new Set<string>();
      const outgoing = new Set<string>();

      const node: IDependencyNode = {
        id: nodeId,
        token,
        provider,
        lifetime: provider.lifetime,
        metadata: provider.metadata,
        dependencies: provider.dependencies || [],
        incomingEdgeIds: incoming,
        outgoingEdgeIds: outgoing,
      };
      nodeMap.set(nodeId, node);
    }

    // Phase 3: Validate dependency relationships (missing, self, duplicates)
    const adjacency = new Map<string, Set<string>>();

    for (const node of nodeMap.values()) {
      const nodeOut = new Set<string>();
      adjacency.set(node.id, nodeOut);

      const seenDeps = new Set<any>();

      for (const dep of node.dependencies) {
        // Validate descriptor
        try {
          validateDescriptor(dep);
        } catch (err: any) {
          errors.push({
            type: 'malformed_descriptor',
            message: `Malformed dependency descriptor on provider ${node.id}: ${err.message}`,
            token: node.token,
          });
          continue;
        }

        const depToken = dep.token;

        // Check for self dependency
        if (depToken === node.token) {
          errors.push({
            type: 'self_dependency',
            message: `Provider ${node.id} depends on itself`,
            token: node.token,
            dependencyToken: depToken,
          });
          continue;
        }

        // Check for duplicate dependency declarations
        if (seenDeps.has(depToken)) {
          errors.push({
            type: 'duplicate_dependency',
            message: `Provider ${node.id} declares duplicate dependency on token ${idGen.getId(depToken)}`,
            token: node.token,
            dependencyToken: depToken,
          });
          continue;
        }
        seenDeps.add(depToken);

        // Check for missing dependency
        if (!providerMap.has(depToken)) {
          if (!dep.optional) {
            errors.push({
              type: 'missing',
              message: `Provider ${node.id} requires missing dependency token: ${idGen.getId(depToken)}`,
              token: node.token,
              dependencyToken: depToken,
            });
          }
        } else {
          // Add temporary edge for cycle detection
          const depNodeId = tokenToNodeId.get(depToken)!;
          nodeOut.add(depNodeId);
        }
      }
    }

    // Phase 4: Run cycle detection if there are no duplicate/missing errors that would corrupt the structure
    // (We can run cycle detector on whatever nodes we successfully mapped)
    const cycles = CycleDetector.detectCycles(nodeMap, adjacency);
    for (const cycle of cycles) {
      errors.push({
        type: 'circular',
        message: `Circular dependency detected: ${cycle.nodes.map((n) => n.id).join(' -> ')}`,
        path: cycle,
      });
    }

    return new ValidationResult(errors);
  }
}
