import { GeneralBootstrap } from '@app/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { PromotionModule } from './promotion.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(PromotionModule);
  GeneralBootstrap.microserviceBootstrap(app, {
    i18nOptions: {
      filterOptions: { detailedErrors: false },
      pipeOptions: { transform: true, whitelist: true },
    },
  });
  await app.listen(3013);
}
bootstrap();
