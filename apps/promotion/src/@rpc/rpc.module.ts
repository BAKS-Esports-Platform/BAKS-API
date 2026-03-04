import { MicroservicesBootstrap, registerQueues } from '@app/common';
import { Global, Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { PromotionRpcService } from './rpc.service';

@Global()
@Module({
  imports: [
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.AUTH_SERVICE,
        MicroservicesBootstrap.Names.STORAGE_SERVICE,
      ]),
    ),
  ],
  exports: [ClientsModule, PromotionRpcService],
  providers: [PromotionRpcService],
})
export class PromotionRpcModule {}
