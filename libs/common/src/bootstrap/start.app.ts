import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as cookieParser from 'cookie-parser';
import helmet from 'helmet';
//import { Logger } from 'nestjs-pino';
import { BootstrapOptions, bootstrapStrategies } from './contracts/bootstrap';
import { MicroservicesBootstrap } from './constants';
import { Logger } from '@nestjs/common';

export class GeneralBootstrap {
  static microserviceBootstrap(
    app: NestExpressApplication,
    options?: BootstrapOptions,
  ) {
    const config = app.get(ConfigService);

    app.use(cookieParser());
    app.use(helmet());
    //app.useLogger(app.get(Logger));
    if (!options?.corsAdditional) {
      app.enableCors(MicroservicesBootstrap.CorsDefault);
    }

    if (options) {
      const strategiesToApply = bootstrapStrategies.filter(
        (strategy) => options[strategy.key],
      );
      for (const strategy of strategiesToApply) {
        const value = options[strategy.key];
        strategy.setup(app, value, config, options);
      }
      if (strategiesToApply.some((strategy) => strategy.requiresStartup)) {
        app.startAllMicroservices();
      }
    }

    process.on('uncaughtException', (error) => app.get(Logger).error(error));
    process.on('unhandledRejection', (error) => app.get(Logger).error(error));
  }
}
