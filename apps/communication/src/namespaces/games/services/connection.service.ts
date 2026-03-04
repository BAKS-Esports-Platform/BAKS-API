import { Inject, Injectable } from '@nestjs/common';
import { PackRedisService } from '../@redis/pack.service';
import { SocketWithSessionData, WsSessionService } from '@ws/session';
import { NotificationGameService } from './notification.service';
import { type TClientPackStatus } from '../types/pack.types';
import { GamePackDto } from '../dto/pack/pack.dto';
import { GameLobbyDto } from '../dto/pack/game_lobby.dto';
import {
  EGamePackStatus,
  MicroservicesBootstrap,
  RpcHandlers,
} from '@app/common';
import { INTERNAL_WS_GAME_ERROR } from '../constants/error.constants';
import { ServerRedisService } from '../@redis/server.service';
import { FinishServerService } from './actions/finish_server.service';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ConnectionGameService {
  constructor(
    private readonly packRedis: PackRedisService,
    private readonly serverRedis: ServerRedisService,
    private readonly session: WsSessionService,
    private readonly notification: NotificationGameService,
    private readonly finishService: FinishServerService,
    @Inject(MicroservicesBootstrap.Names.GAME_SERVICE)
    private readonly gameClient: ClientProxy,
  ) {}

  public async connection(client: SocketWithSessionData) {
    const session = await this.session.getSession(client.user_id.toString());
    if (session.data) {
      const pack = await this.packRedis.getPack(session.data.pack);
      if (pack) {
        const payload = await this.pack_loader(pack, client);
        this.notification.send_pack(client, payload);
      }
    }
  }

  private async pack_loader(pack: GamePackDto, client: SocketWithSessionData) {
    const package_type = {
      [EGamePackStatus.gather]: this.defaultPack.bind(this),
      [EGamePackStatus.agreement]: this.defaultPack.bind(this),
      [EGamePackStatus.ready]: this.gameLobbyPack.bind(this),
      [EGamePackStatus.debate]: this.gameLobbyPack.bind(this),
      [EGamePackStatus.finish]: this.gameLobbyFinishedPack.bind(this),
      default: () => {
        client.emit('error', {
          type: INTERNAL_WS_GAME_ERROR,
          message: 'Invalid pack type',
        });
      },
    };

    return await (package_type[pack.data.status] || package_type['default'])(
      pack,
      client,
    );
  }

  private defaultPack(
    pack: GamePackDto,
    client: SocketWithSessionData,
  ): TClientPackStatus {
    return {
      status: pack.data.status,
      accept: pack.isAccept(client.user_id.toString()),
      accepted: pack.accepted_count,
    };
  }

  private async gameLobbyPack(pack: GamePackDto) {
    const sessions = await this.session.getSessions(pack.member_session_ids);
    const lobby = new GameLobbyDto(pack.data, sessions);
    if (lobby.isServerStarted()) {
      const server = await this.serverRedis.getServer(lobby.server_identity);
      if (!server) {
        lobby.server_credentials = { error: 'Server Not Found!' };
        const gameCancelRequest = this.gameClient.send(
          RpcHandlers.Games.GAME_CANCELED,
          {
            packId: lobby.pack_data.identity,
          },
        );
        await firstValueFrom(gameCancelRequest);
        return lobby.lobby_data;
      }
      lobby.server_credentials = server.server_credentials;
    }
    return lobby.lobby_data;
  }

  private async gameLobbyFinishedPack(pack: GamePackDto) {
    const sessions = await this.session.getSessions(pack.member_session_ids);
    const finished_data = await this.finishService.finished_data(pack);
    const lobby = new GameLobbyDto(finished_data.data, sessions);
    return lobby.lobby_data;
  }
}
