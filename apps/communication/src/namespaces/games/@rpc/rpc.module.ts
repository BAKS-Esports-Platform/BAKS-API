import { MicroservicesBootstrap, registerQueues } from '@app/common';
import { Global, Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';

@Global()
@Module({
  imports: [
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.GAME_SERVICE,
        MicroservicesBootstrap.Names.RATING_SERVICE,
        MicroservicesBootstrap.Names.HISTORY_SERVICE,
      ]),
    ),
  ],
  exports: [ClientsModule],
})
export class GamesRpcModule {}
