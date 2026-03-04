import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { NestExpressApplication } from '@nestjs/platform-express';
import { BootstrapOptions } from '../bootstrap';
import { BootstrapStrategy } from './interfaces/bootstrap-strategy.interface';
import { MicroservicesBootstrap } from '../../constants';

export class CorsStrategy implements BootstrapStrategy<CorsOptions> {
  key: keyof BootstrapOptions = 'corsAdditional';
  requiresStartup = false;

  setup(app: NestExpressApplication, corsOptions?: CorsOptions): void {
    const defaultCors: CorsOptions = MicroservicesBootstrap.CorsDefault;
    const finalCors: CorsOptions =
      corsOptions && Object.keys(corsOptions).length > 0
        ? corsOptions
        : defaultCors;
    app.enableCors(finalCors);
  }
}
