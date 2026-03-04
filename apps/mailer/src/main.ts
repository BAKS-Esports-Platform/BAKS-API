import {
  GeneralBootstrap,
  MicroservicesBootstrap,
  RpcExceptionFilter
} from '@app/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { MailerModule } from './mailer.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(MailerModule);
  GeneralBootstrap.microserviceBootstrap(app, {
    queueConnect: MicroservicesBootstrap.Names.MAILER_SERVICE,
    corsAdditional: {
      origin: ['https://baks.gg', ...MicroservicesBootstrap.CorsDefault.origin],
      credentials: true,
    },
    i18nOptions: {
      filterOptions: { detailedErrors: false },
      pipeOptions: { transform: true, whitelist: true },
    },
  });
  app.useGlobalFilters(new RpcExceptionFilter());
  await app.listen(3080);
}
bootstrap();
