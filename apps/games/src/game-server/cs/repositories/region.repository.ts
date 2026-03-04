import { AbstractRepository } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { GameServerRegionEntity } from '../entities/region.entity';

@Injectable()
export class GameServerRegionRepository extends AbstractRepository<GameServerRegionEntity>(
  GameServerRegionEntity,
) {
  private logger = new Logger(GameServerRegionRepository.name);
}
