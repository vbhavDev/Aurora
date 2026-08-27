// packages/contracts/src/services/IConfigurationManager.ts

import { ServiceToken } from './ServiceToken';
import { IConfigurationManager } from '../config/IConfigurationManager';

/** Token used to retrieve the ConfigurationManager from the ServiceRegistry */
export const IConfigurationManager = new ServiceToken<IConfigurationManager>('IConfigurationManager');
