import { MicroservicesBootstrap } from '@app/common';
import { registerQueues } from '@app/common/bootstrap/helper';
import { Global, Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';

@Global()
@Module({
  imports: [
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.AUTH_SERVICE,
        MicroservicesBootstrap.Names.RATING_SERVICE,
      ]),
    ),
  ],
  exports: [ClientsModule],
})
export class ReportRpcModule {}
