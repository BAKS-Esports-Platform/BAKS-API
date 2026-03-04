import { AbstractRepository } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { GameServerEntity } from '../entities/game_server.entity';

@Injectable()
export class GameServerRepository extends AbstractRepository<GameServerEntity>(
  GameServerEntity,
) {
  private logger = new Logger(GameServerRepository.name);
}
