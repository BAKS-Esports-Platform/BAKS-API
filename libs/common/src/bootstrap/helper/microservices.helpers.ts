import { ConfigService } from '@nestjs/config';
import {
  ClientsProviderAsyncOptions,
  RmqOptions,
  Transport,
} from '@nestjs/microservices';
import { MicroservicesBootstrap } from '../constants';

export function registerQueues(
  queues: MicroservicesBootstrap.Names[],
): ClientsProviderAsyncOptions[] {
  return queues.map((queueName) => ({
    name: queueName,
    inject: [ConfigService],
    useFactory: (configService: ConfigService): RmqOptions => ({
      transport: Transport.RMQ,
      options: {
        urls: [configService.getOrThrow<string>('RABBITMQ_URI')],
        queue: queueName,
        queueOptions:
          MicroservicesBootstrap.MicroservicesQueueOptions[queueName],
      },
    }),
  }));
}
