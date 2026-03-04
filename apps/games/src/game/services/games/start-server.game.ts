import { Injectable } from '@nestjs/common';
import { GamePackDto } from '../../../game/dto/pack/pack.dto';
import { GameServerApiService } from '../../../game-server/cs/api/game-server/game-server.service';
import { RunGameServerCompetitiveDto } from '../../../game-server/cs/api/game-server/dto/run-competitive.dto';

@Injectable()
export class StartGameServerService {
  constructor(private readonly gameServer: GameServerApiService) {}

  public async startServer(pack: GamePackDto) {
    const config = new RunGameServerCompetitiveDto(pack, {
      region: 'DE',
    });
    await this.gameServer.runCompetitive(config);
  }
}
