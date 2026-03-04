import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameServerRegionEntity } from '../../entities/region.entity';
import { GameServerRegionRepository } from '../../repositories/region.repository';
import { GameServerRegionController } from './region.controller';
import { GameServerRegionService } from './region.service';

@Module({
  imports: [TypeOrmModule.forFeature([GameServerRegionEntity])],
  controllers: [GameServerRegionController],
  providers: [GameServerRegionRepository, GameServerRegionService],
  exports: [GameServerRegionRepository],
})
export class GameServerRegionModule {}
