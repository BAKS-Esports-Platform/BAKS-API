import {
  GeneralBootstrap,
  MicroservicesBootstrap,
  RpcExceptionFilter,
} from '@app/common';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { GamesModule } from './games.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(GamesModule);
  GeneralBootstrap.microserviceBootstrap(app, {
    queueConnect: MicroservicesBootstrap.Names.GAME_SERVICE,
  });
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.useGlobalFilters(new RpcExceptionFilter());
  await app.listen(3009);
}
bootstrap();
