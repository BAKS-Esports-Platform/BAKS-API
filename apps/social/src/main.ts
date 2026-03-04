import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import {
  GeneralBootstrap,
  MicroservicesBootstrap,
  RpcExceptionFilter,
} from '@app/common';
import { SocialModule } from './social.module';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(SocialModule);
  GeneralBootstrap.microserviceBootstrap(app, {
    queueConnect: MicroservicesBootstrap.Names.SOCIAL_SERVICE,
  });

  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.useGlobalFilters(new RpcExceptionFilter());
  await app.listen(3004);
}
bootstrap();
