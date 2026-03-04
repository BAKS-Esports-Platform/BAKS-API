import { Injectable } from '@nestjs/common';
import { ServerExternalGameService } from '../../../server_external/services/server-external-game.service';
import { GameServerRepository } from '../../../repositories/game.repository';

@Injectable()
export class StopActionService {
  constructor(
    private readonly gameService: ServerExternalGameService,
    private readonly gamseServerRepository: GameServerRepository,
  ) {}

  public async stop(id: string, db = true) {
    return await this.gameService.game_server_stop(
      { gameServerId: id },
      async (result) => {
        if (result.status && db) {
          await this.gamseServerRepository.remove({ game_server_id: id });
        }
        return result;
      },
    );
  }
}
