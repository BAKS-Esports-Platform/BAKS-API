import { Module } from '@nestjs/common';
import { ServerExternalModule } from '../../server_external/server-external.module';
import { GameServerTokenService } from './token.service';
import { GameServerTokenController } from './token.controller';

@Module({
  imports: [ServerExternalModule],
  controllers: [GameServerTokenController],
  providers: [GameServerTokenService],
})
export class GameServerTokenModule {}
