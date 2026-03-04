import { MicroservicesBootstrap, registerQueues } from '@app/common';
import { Global, Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { RpcRatingService } from './rpc.service';

@Global()
@Module({
  imports: [
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.AUTH_SERVICE,
        MicroservicesBootstrap.Names.COMMUNICATION_SERVICE,
        MicroservicesBootstrap.Names.HISTORY_SERVICE,
      ]),
    ),
  ],
  providers: [RpcRatingService],
  exports: [ClientsModule, RpcRatingService],
})
export class RatingRpcModule {}
