import { NestFactory } from '@nestjs/core';
import { NotificationsModule } from './notifications.module';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { GeneralBootstrap, MicroservicesBootstrap } from '@app/common';

async function bootstrap() {
  const app =
    await NestFactory.create<NestExpressApplication>(NotificationsModule);
  GeneralBootstrap.microserviceBootstrap(app, {
    queueConnect: MicroservicesBootstrap.Names.NOTIFICATION_SERVICE,
  });
  app.useGlobalPipes(new ValidationPipe());
  await app.listen(3002);
}
bootstrap();
