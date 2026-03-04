import { GeneralBootstrap, MicroservicesBootstrap } from '@app/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { StorageModule } from './storage.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(StorageModule);
  GeneralBootstrap.microserviceBootstrap(app, {
    queueConnect: MicroservicesBootstrap.Names.STORAGE_SERVICE,
    i18nOptions: {
      filterOptions: { detailedErrors: false },
      pipeOptions: { transform: true, whitelist: true },
    },
  });
  await app.listen(3005);
}
bootstrap();
