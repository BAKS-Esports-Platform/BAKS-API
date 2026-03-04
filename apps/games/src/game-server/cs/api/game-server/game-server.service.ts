import { BadRequestException, Injectable } from '@nestjs/common';
import { RunGameServerDto } from './dto/run-server.dto';
import { GameServerRegionRepository } from '../../repositories/region.repository';
import { GameServerModeRepository } from '../../repositories/mode.repository';
import { RunActionService } from './actions/run.action';
import { StopActionService } from './actions/stop.action';
import { GameServerRepository } from '../../repositories/game.repository';
import { PaginationDto } from '@app/common/contracts/pagination';
import { ServerRedisService } from '../../@redis/server-redis.service';
import { RunGameServerCompetitiveDto } from './dto/run-competitive.dto';
import { ConfigTypeEnum } from '@app/common/server/game_server.types';

@Injectable()
export class GameServerApiService {
  constructor(
    private readonly regionRepository: GameServerRegionRepository,
    private readonly modeRepository: GameServerModeRepository,
    private readonly gamseServerRepository: GameServerRepository,
    private readonly serverRedisService: ServerRedisService,

    private readonly runActionService: RunActionService,
    private readonly stopActionService: StopActionService,
  ) {}

  public async run(config: RunGameServerDto) {
    const mode = await this.modeRepository.findOne(
      { id: +config.mode },
      {
        skipError: true,
      },
    );
    if (!mode) {
      throw new BadRequestException('Mode not found.');
    }
    config.mode = mode;
    const region = await this.regionRepository.findOne(
      { id: +config.region },
      {
        skipError: true,
      },
    );
    if (!region) {
      throw new BadRequestException('Region not found.');
    }
    config.region = region;

    return await this.runActionService.run(config);
  }

  public async runCompetitive(config: RunGameServerCompetitiveDto) {
    const mode = await this.modeRepository.findOne(
      { name: ConfigTypeEnum.competitive },
      { skipError: true },
    );
    if (!mode) {
      throw new BadRequestException('Competitive config not found.');
    }
    config.mode = mode.name as ConfigTypeEnum;
    return await this.runActionService.run_competitive(config);
  }

  public async stop(id: string, db = true) {
    return await this.stopActionService.stop(id, db);
  }

  public async get_games(query: PaginationDto) {
    const servers = await this.gamseServerRepository.findAll(query, {
      transform: false,
      relations: ['region'],
    });

    const need_validate = servers.data.map((server) => {
      return `${server.region.code}:${server.game_server_id}`;
    });

    const rt_server = await this.serverRedisService.getServers(need_validate);

    const ready_servers = [];

    for (const rt of rt_server) {
      const server = servers.data.find(
        (server) => server.game_server_id === rt.id,
      );

      ready_servers.push({
        ...rt,
        public_ids: server.public_ids,
        region: server.region.code,
      });
    }

    servers.data = ready_servers;
    return servers;
  }
}
