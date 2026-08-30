// packages/contracts/src/services/IConfigurationManager.ts

import { ServiceToken } from './ServiceToken';
import { IConfigurationManager as IConfigMgr } from '../config/IConfigurationManager';

export interface IConfigurationManager extends IConfigMgr {}
export const IConfigurationManager = new ServiceToken<IConfigurationManager>(
  'IConfigurationManager'
);
