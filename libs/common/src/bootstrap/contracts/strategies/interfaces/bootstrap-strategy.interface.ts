import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { BootstrapOptions } from '../../bootstrap';
interface DefaultStrategyValue {}

export interface BootstrapStrategy<T = DefaultStrategyValue> {
  key: keyof BootstrapOptions;
  requiresStartup: boolean;

  setup(
    app: NestExpressApplication,
    value: T,
    config?: ConfigService,
    options?: BootstrapOptions,
  ): void;
}
