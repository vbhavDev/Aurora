// packages/contracts/src/config/IConfigurationStore.ts

import { IConfigurationSnapshot } from './IConfigurationSnapshot';

/**
 * Store that holds the active immutable configuration snapshot.
 */
export interface IConfigurationStore {
  /** Get the current snapshot. */
  getSnapshot(): IConfigurationSnapshot;

  /** Replace the current snapshot with a new one. */
  replace(snapshot: IConfigurationSnapshot): void;
}
