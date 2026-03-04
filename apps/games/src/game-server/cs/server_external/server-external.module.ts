import { Module } from '@nestjs/common';
import { ServerExternalService } from './services/server-external.service';
import { ServerExternalConfigService } from './services/server-external-mode.service';
import { ServerExternalGameService } from './services/server-external-game.service';
import { ServerExternalWhitelistService } from './services/server-external-whitelist.service';
import { ServerExternalTokenService } from './services/server-external-token.service';

@Module({
  imports: [],
  controllers: [],
  providers: [
    ServerExternalService,
    ServerExternalConfigService,
    ServerExternalGameService,
    ServerExternalWhitelistService,
    ServerExternalTokenService,
  ],
  exports: [
    ServerExternalService,
    ServerExternalConfigService,
    ServerExternalGameService,
    ServerExternalWhitelistService,
    ServerExternalTokenService,
  ],
})
export class ServerExternalModule {}
