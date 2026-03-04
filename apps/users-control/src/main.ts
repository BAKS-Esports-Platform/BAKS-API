import { GeneralBootstrap, RpcExceptionFilter } from '@app/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Logger } from 'nestjs-pino';
import { UsersControlModule } from './users-control.module';

async function bootstrap() {
  const app =
    await NestFactory.create<NestExpressApplication>(UsersControlModule);
  GeneralBootstrap.microserviceBootstrap(app, {
    i18nOptions: {
      filterOptions: { detailedErrors: false },
      pipeOptions: { transform: true, whitelist: true },
    },
  });
  app.useGlobalFilters(new RpcExceptionFilter());
  app.useLogger(app.get(Logger));
  await app.listen(process.env.port ?? 3014);
}
bootstrap();
