import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServerWhitelistRepository } from '../../repositories/whitelist.repository';
import { ServerWhitelistService } from './server-whitelist.service';
import { ServerWhitelistController } from './server-whitelist.controller';
import { ServerGlobalWhitelistEntity } from '../../entities/whitelist.entity';
import { AddWhitelistService } from './actions/add.action';
import { RemoveWhitelistService } from './actions/remove.action';
import { ServerExternalModule } from '../../server_external/server-external.module';
import { CSVparser } from '@app/common';
import { HttpModule } from '@nestjs/axios';
import { FileDownloadService } from '../../@utils/file-downloader.utils.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ServerGlobalWhitelistEntity]),
    ServerExternalModule,
    HttpModule,
  ],
  controllers: [ServerWhitelistController],
  providers: [
    ServerWhitelistRepository,
    FileDownloadService,
    RemoveWhitelistService,
    AddWhitelistService,
    ServerWhitelistService,
    CSVparser,
  ],
  exports: [ServerWhitelistService],
})
export class ServerWhitelistModule {}
