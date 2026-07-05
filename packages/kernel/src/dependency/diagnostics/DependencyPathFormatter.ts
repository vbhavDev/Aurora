import { DependencyPath } from '@aurora/contracts';

export class DependencyPathFormatter {
  /**
   * Formats a DependencyPath into a developer-friendly arrow-separated string.
   * e.g. "Class(A) -> InjectionToken(B) -> Class(C) -> Class(A)"
   */
  public static format(path: DependencyPath): string {
    if (!path || !path.nodes) return '';
    return path.nodes.map((node) => node.id).join(' -> ');
  }
}
