import { GeneralBootstrap, MicroservicesBootstrap } from '@app/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { RedisIoAdapter } from '@ws/session';
import { CommunicationModule } from './communication.module';

async function bootstrap() {
  const app =
    await NestFactory.create<NestExpressApplication>(CommunicationModule);

  GeneralBootstrap.microserviceBootstrap(app, {
    queueConnect: MicroservicesBootstrap.Names.COMMUNICATION_SERVICE,
    i18nOptions: {
      filterOptions: { detailedErrors: false },
      pipeOptions: { transform: true, whitelist: true },
    },
  });

  const redisIoAdapter = new RedisIoAdapter(app);
  await redisIoAdapter.connectToRedis();

  app.useWebSocketAdapter(redisIoAdapter);
  const server = await app.listen(3007);

  process.on('message', (message, connection: any) => {
    if (message !== 'sticky-session:connection') {
      return;
    }
    server.emit('connection', connection);
    connection.resume();
  });
}
bootstrap();
