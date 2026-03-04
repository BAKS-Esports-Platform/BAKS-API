import { ModuleMetadata, Type } from '@nestjs/common/interfaces';

import { SteamConfigOptions } from './steam-config-options.interface';
import { SteamOtionFactory } from './steam-option-factory.interface';

export interface SteamConfigAsyncOptions
  extends Pick<ModuleMetadata, 'imports'> {
  inject?: any[];
  useExisting?: Type<SteamOtionFactory>;
  useClass?: Type<SteamOtionFactory>;
  useFactory?: (
    ...args: any[]
  ) => Promise<SteamConfigOptions> | SteamConfigOptions;
}
