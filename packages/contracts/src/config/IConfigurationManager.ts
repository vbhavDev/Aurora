import { ConfigurationDiagnostics } from './ConfigurationDiagnostics';
import { IConfigurationProvider } from './IConfigurationProvider';
import { IConfigurationSchema } from './IConfigurationSchema';
import { IConfigurationSnapshot } from './IConfigurationSnapshot';

/**
 * Public, platform-independent configuration service exposed by the kernel.
 */
export interface IConfigurationManager {
  registerProvider(provider: IConfigurationProvider): void;
  registerSchema(schema: IConfigurationSchema): void;
  load(): Promise<IConfigurationSnapshot>;
  getSnapshot(): IConfigurationSnapshot;
  get<T = unknown>(key: string): T | undefined;
  has(key: string): boolean;
  getDiagnostics(): ConfigurationDiagnostics;
}
