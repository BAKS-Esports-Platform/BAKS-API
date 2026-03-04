import { NestFactory } from '@nestjs/core';
import { RedisSystemSubModule } from './redis_system_sub.module';

async function bootstrap() {
  await NestFactory.createApplicationContext(RedisSystemSubModule);
}
bootstrap();
