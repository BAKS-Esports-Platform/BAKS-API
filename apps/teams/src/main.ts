import { NestFactory } from '@nestjs/core';
import {
  GeneralBootstrap,
  I18nValidationExceptionCustomFilter,
  MicroservicesBootstrap,
} from '@app/common';
import { I18nValidationPipe } from 'nestjs-i18n';
import { TeamModule } from './team.module';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(TeamModule);
  GeneralBootstrap.microserviceBootstrap(app, {
    queueConnect: MicroservicesBootstrap.Names.TEAM_SERVICE,
    i18nOptions: {
      filterOptions: { detailedErrors: false },
      pipeOptions: { transform: true, whitelist: true },
    },
  });

  app.useGlobalFilters(
    new I18nValidationExceptionCustomFilter({ detailedErrors: false }),
  );
  app.useGlobalPipes(
    new I18nValidationPipe({ transform: true, whitelist: true }),
  );
  await app.listen(3041);
}
bootstrap();
