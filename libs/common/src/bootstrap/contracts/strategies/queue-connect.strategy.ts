import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { Transport } from '@nestjs/microservices';
import { BootstrapStrategy } from './interfaces/bootstrap-strategy.interface';
import { MicroservicesBootstrap } from '../../constants';
import { BootstrapOptions } from '../bootstrap';

export class QueueConnectStrategy
  implements BootstrapStrategy<MicroservicesBootstrap.Names>
{
  key: keyof BootstrapOptions = 'queueConnect';
  requiresStartup = true;
  setup(
    app: NestExpressApplication,
    queueOrQueues:
      | MicroservicesBootstrap.Names
      | MicroservicesBootstrap.Names[],
    config: ConfigService,
  ): void {
    const queues = Array.isArray(queueOrQueues)
      ? queueOrQueues
      : [queueOrQueues];

    for (const queueName of queues) {
      app.connectMicroservice({
        transport: Transport.RMQ,
        options: {
          urls: [config.getOrThrow('RABBITMQ_URI')],
          queue: queueName,
          queueOptions:
            MicroservicesBootstrap.MicroservicesQueueOptions[queueName],
        },
      });
    }
  }
}
