import { DynamicModule, Module, Provider } from '@nestjs/common';
import { SteamConfigAsyncOptions } from './interfaces/steam-module-connect-async.interface';
import { STEAM_CONFIG_OPTIONS } from './constants';
import { SteamService } from './steam.service';
import { SteamOtionFactory } from './interfaces/steam-option-factory.interface';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [JwtModule],
})
export class SteamModule {
  public static registerAsync(
    configOptions?: SteamConfigAsyncOptions,
  ): DynamicModule {
    return {
      module: SteamModule,
      imports: configOptions.imports || [],
      providers: [this.createConfigAsyncProviders(configOptions), SteamService],
      exports: [SteamService],
    };
  }

  private static createConfigAsyncProviders(
    options: SteamConfigAsyncOptions,
  ): Provider {
    if (options) {
      if (options.useFactory) {
        return {
          provide: STEAM_CONFIG_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        };
      } else {
        return {
          provide: STEAM_CONFIG_OPTIONS,
          useFactory: async (optionsFactory: SteamOtionFactory) =>
            await optionsFactory.createSteamConfigOptions(),
          inject: [options.useExisting || options.useClass],
        };
      }
    } else {
      return {
        provide: STEAM_CONFIG_OPTIONS,
        useValue: {},
      };
    }
  }
}
