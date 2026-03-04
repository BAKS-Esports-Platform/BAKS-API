import { AbstractRepository } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { GameServerModeEntity } from '../entities/modes.entity';

@Injectable()
export class GameServerModeRepository extends AbstractRepository<GameServerModeEntity>(
  GameServerModeEntity,
) {
  private logger = new Logger(GameServerModeRepository.name);
}
