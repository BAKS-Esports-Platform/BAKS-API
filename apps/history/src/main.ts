import {
  GeneralBootstrap,
  MicroservicesBootstrap,
  RpcExceptionFilter,
} from '@app/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { HistoryModule } from './history.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(HistoryModule);
  GeneralBootstrap.microserviceBootstrap(app, {
    queueConnect: MicroservicesBootstrap.Names.HISTORY_SERVICE,
    i18nOptions: {
      filterOptions: { detailedErrors: false },
      pipeOptions: { transform: true, whitelist: true },
    },
  });
  app.useGlobalFilters(new RpcExceptionFilter());
  await app.listen(3043);
}
bootstrap();
