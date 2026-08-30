/**
 * Immutable operational data produced by the configuration subsystem.
 */
export interface ConfigurationDiagnostics {
  readonly snapshotVersion: number;
  readonly snapshotTimestamp: number | null;
  readonly checksum: string | null;
  readonly providerCount: number;
  readonly schemaCount: number;
  readonly overrideCount: number;
  readonly loadCount: number;
  readonly reloadCount: number;
  readonly validationDurationMs: number;
  readonly mergeDurationMs: number;
}
