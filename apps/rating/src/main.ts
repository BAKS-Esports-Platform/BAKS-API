import {
  GeneralBootstrap,
  I18nValidationExceptionCustomFilter,
  MicroservicesBootstrap,
} from '@app/common';
import { I18nValidationPipe } from 'nestjs-i18n';
import { RatingModule } from './rating.module';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(RatingModule);
  GeneralBootstrap.microserviceBootstrap(app, {
    queueConnect: MicroservicesBootstrap.Names.RATING_SERVICE,
    i18nOptions: {
      filterOptions: { detailedErrors: false },
      pipeOptions: { transform: true, whitelist: true },
    },
  });
  await app.listen(3012);
}
bootstrap();
