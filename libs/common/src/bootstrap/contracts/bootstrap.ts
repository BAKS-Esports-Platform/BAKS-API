import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { MicroservicesBootstrap } from '../constants/services';
import {
  QueueConnectStrategy,
  CorsStrategy,
  I18nUseStrategy,
} from './strategies';
import {
  BootstrapStrategy,
  I18nBootstrapOptions,
} from './strategies/interfaces';

export type BootstrapOptions = {
  queueConnect?: MicroservicesBootstrap.Names | MicroservicesBootstrap.Names[];
  corsAdditional?: CorsOptions;
  i18nOptions?: I18nBootstrapOptions;
};

/**
 * Add any new strategies here as you extend your options.
 */
export const bootstrapStrategies: BootstrapStrategy[] = [
  new QueueConnectStrategy(),
  new CorsStrategy(),
  new I18nUseStrategy(),
];
