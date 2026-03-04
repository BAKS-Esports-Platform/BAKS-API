import { Inject, Injectable } from '@nestjs/common';
import { PackRedisService } from '../../@redis/pack.service';
import { ServerRedisService } from '../../@redis/server.service';
import { GamePackDto } from '../../dto/pack/pack.dto';
import { NotificationGameService } from '../notification.service';
import { EGamePackStatus, GAMES_SERVICE, RpcHandlers } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { TGameServer } from '../../types/pack.types';
import { EGameServerRunStatus } from '@app/common/server/game_server.types';

@Injectable()
export class StartServerService {
  constructor(
    private readonly packRedis: PackRedisService,
    private readonly serverRedis: ServerRedisService,
    private readonly notification: NotificationGameService,
    @Inject(GAMES_SERVICE) private readonly gameService: ClientProxy,
  ) {}

  public async start_server(pack: GamePackDto) {
    pack.data.status = EGamePackStatus.ready;
    pack.init_server_stage();
    this.packRedis.setPack(pack.data);
    this.notification.server_starts(pack.member_session_ids, pack.data.stage);
    this.gameService.emit(RpcHandlers.Server.START_SERVER, {
      packIdentity: pack.pack_identity,
    });
  }

  public async server_started(payload: TGameServer) {
    const pack = await this.packRedis.getPack(payload.pack);
    if (!pack) {
      return;
    }
    const server_identity = `${payload.server.server_id}:${payload.pack}`;
    pack.data.server = server_identity;
    await this.packRedis.setPack(pack.data);

    const server = await this.serverRedis.getServer(server_identity);
    server.data.status = EGameServerRunStatus.in_game;
    this.serverRedis.updateServer(server_identity, server.data);
    this.notification.server_started(
      pack.member_session_ids,
      server.server_credentials,
    );
  }
}
