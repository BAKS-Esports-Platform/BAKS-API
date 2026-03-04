import { SteamConfigOptions } from './steam-config-options.interface';

export interface SteamOtionFactory {
  createSteamConfigOptions(): Promise<SteamConfigOptions> | SteamConfigOptions;
}
