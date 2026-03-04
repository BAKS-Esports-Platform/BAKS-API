import { Injectable } from '@nestjs/common';
import { WhitelistRpcDto } from './dto/whitelist.dto';
import { ServerWhitelistService } from './api/whitelist/server-whitelist.service';
import { GameServerApiService } from './api/game-server/game-server.service';
import { PackRedisService } from '../../@redis/pack.service';
import { RpcException } from '@nestjs/microservices';
import { RunGameServerCompetitiveDto } from './api/game-server/dto/run-competitive.dto';

@Injectable()
export class ServersService {
  constructor(
    private readonly whitelist: ServerWhitelistService,
    private readonly gameServer: GameServerApiService,
    private readonly packService: PackRedisService,
  ) {}

  async add(data: WhitelistRpcDto) {
    return await this.whitelist.add(data);
  }

  async startServer(payload: { packIdentity: string }) {
    const pack = await this.packService.getPack(payload.packIdentity);
    if (!pack) {
      throw new RpcException('Pack not found');
    }

    const config = new RunGameServerCompetitiveDto(pack, {
      region: 'DE',
    });

    try {
      return await this.gameServer.runCompetitive(config);
    } catch (e) {
      throw new RpcException(e.message);
    }
  }
}
