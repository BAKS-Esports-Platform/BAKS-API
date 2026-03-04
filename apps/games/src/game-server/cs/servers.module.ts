import { DatabaseModule } from '@app/common';
import { Module } from '@nestjs/common';
import { SessionModule } from '@ws/session';
import { ApiModule } from './api/api.module';
import { ServersController } from './servers.controller';
import { ServersService } from './servers.service';
import { GamesPackModule } from '../../@redis/pack.module';

@Module({
  imports: [DatabaseModule, SessionModule, ApiModule, GamesPackModule],
  controllers: [ServersController],
  providers: [ServersService],
})
export class CsServerModule {}
