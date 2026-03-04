import { MicroservicesBootstrap, registerQueues } from '@app/common';
import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { RpcAuthService } from './rpc.service';

@Module({
  imports: [
    ClientsModule.registerAsync(
      registerQueues([MicroservicesBootstrap.Names.MAILER_SERVICE]),
    ),
  ],
  exports: [ClientsModule, RpcAuthService],
  providers: [RpcAuthService],
})
export class AuthRpcModule {}
