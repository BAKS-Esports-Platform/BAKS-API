import { Module } from '@nestjs/common';
import { CsServerModule } from './cs/servers.module';

@Module({
  imports: [CsServerModule],
  controllers: [],
  providers: [],
})
export class GameServerModule {}
