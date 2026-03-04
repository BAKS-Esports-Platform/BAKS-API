import { Module } from '@nestjs/common';
import { ServerExternalModule } from '../server_external/server-external.module';
import { GameServerModeModule } from './mode/mode.module';
import { GameServerRegionModule } from './region/region.module';
import { ServerModule } from './server/server.module';
import { GameServerApiModule } from './game-server/game-server.module';
import { ServerWhitelistModule } from './whitelist/server-whitelist.module';
import { GameServerTokenModule } from './token/token.module';

@Module({
  imports: [
    ServerExternalModule,
    ServerModule,
    GameServerApiModule,
    GameServerModeModule,
    GameServerRegionModule,
    ServerWhitelistModule,
    GameServerTokenModule,
  ],
  controllers: [],
  providers: [],
  exports: [ServerWhitelistModule, GameServerApiModule],
})
export class ApiModule {}
