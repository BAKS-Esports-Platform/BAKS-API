import { MicroservicesBootstrap, registerQueues } from '@app/common';
import { Global, Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';

@Global()
@Module({
  imports: [
    ClientsModule.registerAsync(
      registerQueues([MicroservicesBootstrap.Names.COMMUNICATION_SERVICE]),
    ),
  ],
  exports: [ClientsModule],
})
export class SystemRpcModule {}
