import { NestFactory } from '@nestjs/core';
import { PaymentsModule } from './payments.module';
import { Logger } from 'nestjs-pino';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(PaymentsModule);
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'https://dev.baks.gg',
      'http://localhost:9000',
    ],
    credentials: true,
  });
  app.enableCors();
  app.useLogger(app.get(Logger));
  app.useGlobalPipes(new ValidationPipe());
  await app.listen(3100);
}
bootstrap();
