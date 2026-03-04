import { GeneralBootstrap } from '@app/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { NewsModule } from './news.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(NewsModule);
  GeneralBootstrap.microserviceBootstrap(app, {
    i18nOptions: {
      filterOptions: { detailedErrors: false },
      pipeOptions: { transform: true, whitelist: true },
    },
  });
  await app.listen(3003);
}
bootstrap();
