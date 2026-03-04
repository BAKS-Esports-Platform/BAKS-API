import { MicroservicesBootstrap, registerQueues } from '@app/common';
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { SERVER_RMQ_QUEUE } from './constants/rpc.constants';

@Global()
@Module({
  imports: [
    ClientsModule.registerAsync([
      ...registerQueues([
        MicroservicesBootstrap.Names.AUTH_SERVICE,
        MicroservicesBootstrap.Names.COMMUNICATION_SERVICE,
        MicroservicesBootstrap.Names.STORAGE_SERVICE,
      ]),
      {
        inject: [ConfigService],
        name: SERVER_RMQ_QUEUE,
        useFactory: (configService: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [configService.getOrThrow<string>('RABBITMQ_EXTERNAL_URI')],
            queue: SERVER_RMQ_QUEUE,
          },
        }),
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class GamesRpcModule {}
