import {
  GeneralBootstrap,
  MicroservicesBootstrap,
  RpcExceptionFilter,
} from '@app/common';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { TournamentGamesModule } from './tournamentGamesModule.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(
    TournamentGamesModule,
  );
  GeneralBootstrap.microserviceBootstrap(app, {
    queueConnect: MicroservicesBootstrap.Names.TOURNAMENT_GAMES_SERVICE,
    i18nOptions: {
      filterOptions: { detailedErrors: false },
      pipeOptions: { transform: true, whitelist: true },
    },
  });
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.useGlobalFilters(new RpcExceptionFilter());
  await app.listen(3039, () =>
    console.log('Tournament-games api was started on port: 3039'),
  );
}

bootstrap();
