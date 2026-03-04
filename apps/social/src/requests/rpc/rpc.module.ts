import { MicroservicesBootstrap, registerQueues } from '@app/common';
import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { RequestRepository } from '../repository/request.repository';
import { RpcController } from './rpc.controller';
import { RpcService } from './rpc.service';

@Module({
  imports: [
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.AUTH_SERVICE,
        MicroservicesBootstrap.Names.COMMUNICATION_SERVICE,
      ]),
    ),
  ],
  controllers: [RpcController],
  providers: [RpcService, RequestRepository],
  exports: [ClientsModule],
})
export class RpcModule {}
