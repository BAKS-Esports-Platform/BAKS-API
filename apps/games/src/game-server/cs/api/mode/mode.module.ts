import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameServerModeEntity } from '../../entities/modes.entity';
import { GameServerModeRepository } from '../../repositories/mode.repository';
import { GameServerModeController } from './mode.controller';
import { GameServerModeService } from './mode.service';
import { ServerExternalModule } from '../../server_external/server-external.module';
import { CreateConfigService } from './actions/create.action';
import { DeleteConfigService } from './actions/delete.action';
import { GetConfigService } from './actions/get.action';
import { CSVparser } from '@app/common';
import { HttpModule } from '@nestjs/axios';
import { FileDownloadService } from '../../@utils/file-downloader.utils.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([GameServerModeEntity]),
    ServerExternalModule,
    HttpModule,
  ],
  controllers: [GameServerModeController],
  providers: [
    GameServerModeRepository,
    CreateConfigService,
    DeleteConfigService,
    GetConfigService,
    GameServerModeService,
    FileDownloadService,
    CSVparser,
  ],
  exports: [GameServerModeRepository],
})
export class GameServerModeModule {}
