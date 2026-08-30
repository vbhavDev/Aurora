import { IConfigurationSnapshot, IConfigurationStore } from '@aurora/contracts';
import { ConfigurationSnapshot } from './ConfigurationSnapshot';

/** Stores the active configuration snapshot and replaces it atomically. */
export class ConfigurationStore implements IConfigurationStore {
  private snapshot: IConfigurationSnapshot = new ConfigurationSnapshot({});

  public getSnapshot(): IConfigurationSnapshot {
    return this.snapshot;
  }

  public replace(snapshot: IConfigurationSnapshot): void {
    this.snapshot = snapshot;
  }
}
