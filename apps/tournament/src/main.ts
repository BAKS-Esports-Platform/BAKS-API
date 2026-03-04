import { GeneralBootstrap, MicroservicesBootstrap } from '@app/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { TournamentModule } from './tournament.module';

async function bootstrap() {
  const app =
    await NestFactory.create<NestExpressApplication>(TournamentModule);
  GeneralBootstrap.microserviceBootstrap(app, {
    queueConnect: MicroservicesBootstrap.Names.TOURNAMENT_SERVICE,
    i18nOptions: {
      filterOptions: { detailedErrors: false },
      pipeOptions: { transform: true, whitelist: true },
    },
  });
  await app.listen(3040);
}
bootstrap();
