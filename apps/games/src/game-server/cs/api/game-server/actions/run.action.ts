import { Injectable, Logger } from '@nestjs/common';
import { ServerExternalGameService } from '../../../server_external/services/server-external-game.service';
import { RunGameServerDto } from '../dto/run-server.dto';
import { RunGameDto } from '../../../server_external/dto/create-game.dto';
import { GameServerModeEntity } from '../../../entities/modes.entity';
import { GameServerRegionEntity } from '../../../entities/region.entity';
import { GameServerRepository } from '../../../repositories/game.repository';
import { RunGameServerCompetitiveDto } from '../dto/run-competitive.dto';
import { ConfigTypeEnum } from '@app/common/server/game_server.types';

@Injectable()
export class RunActionService {
  private readonly logger = new Logger(RunActionService.name);
  constructor(
    private readonly gameService: ServerExternalGameService,
    private readonly gameServerRepository: GameServerRepository,
  ) {}

  public async run(config: RunGameServerDto) {
    const mode = config.mode as GameServerModeEntity;
    const region = config.region as GameServerRegionEntity;

    const payload: RunGameDto = {
      lobbyId: config.lobbyId ? config.lobbyId : '0',
      pack: config.lobbyId ? config.lobbyId : '0',
      map: config.map,
      type: mode.name as ConfigTypeEnum,
      maxPlayers: config.maxPlayers,
      region: region.code,
      password: config.password ? config.password : null,
      generatePassword: config.generatePassword
        ? config.generatePassword
        : null,
    };
    return await this.gameService.game_server_run(payload, async (result) => {
      if (result.status) {
        return await this.gameServerRepository.create({
          map: config.map,
          maxPlayers: config.maxPlayers,
          region: region,
          mode: mode,
          password: result.payload.password ? result.payload.password : null,
          game_server_id: result.payload.gameServerId,
          public_ids: result.payload.publicIps,
        });
      }
      return result;
    });
  }

  public async run_competitive(config: RunGameServerCompetitiveDto) {
    const payload: RunGameDto = {
      lobbyId: config.pack,
      pack: config.pack,
      map: config.map,
      type: config.mode,
      maxPlayers: 10,
      region: [config.region],
      password: null,
      generatePassword: true,
      commands: config.commands,
    };
    this.logger.log('Competitive server', payload);
    return await this.gameService.game_server_run(payload, async (result) => {
      if (!result.status) {
        // abort;
      }
      this.logger.log('Competitive server', result);
      return result;
    });
  }
}
