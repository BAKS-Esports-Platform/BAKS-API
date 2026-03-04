import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServerEntity } from '../../entities/servers.entity';
import { ServerRepository } from '../../repositories/server.repository';
import { ServerController } from './server.controller';
import { ServerService } from './server.service';
import { ServerExternalModule } from '../../server_external/server-external.module';
import { CreateServerService } from './actions/create-server.service';
import { GameServerRegionModule } from '../region/region.module';
import { ServerStatusService } from './actions/server-status.service';
import { DeleteServerService } from './actions/delete-server.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ServerEntity]),
    ServerExternalModule,
    GameServerRegionModule,
  ],
  controllers: [ServerController],
  providers: [
    ServerRepository,
    CreateServerService,
    ServerStatusService,
    DeleteServerService,
    ServerService,
  ],
})
export class ServerModule {}
