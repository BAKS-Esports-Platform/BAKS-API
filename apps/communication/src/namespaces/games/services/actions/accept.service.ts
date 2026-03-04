import { Inject, Injectable } from '@nestjs/common';
import { SocketWithSessionData, WsSessionService } from '@ws/session';
import { PackRedisService } from '../../@redis/pack.service';
import { NotificationGameService } from '../notification.service';
import { UserAcceptedDto } from '../../dto/notification.dto';
import { GameLobbyService } from '../game_lobby/game.service';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { WsException } from '@nestjs/websockets';
import { GamePackDto } from '../../dto/pack/pack.dto';
import { ERROR_GAME__CANT_START } from '../../constants/error.constants';
import {
  EGamePackStatus,
  MicroservicesBootstrap,
  RpcHandlers,
} from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { ESessionStatus } from '@ws/session/dto/session.dto';

@Injectable()
export class AcceptService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.GAME_SERVICE)
    private readonly gameService: ClientProxy,
    private readonly packRedis: PackRedisService,
    private readonly sessionService: WsSessionService,
    private readonly notification: NotificationGameService,
    private readonly gameLobby: GameLobbyService,
  ) {}

  public async accept(client: SocketWithSessionData) {
    const session = await this.sessionService.getSession(
      client.user_id.toString(),
    );

    const pack = await this.getPack(session);
    await this.setAccept(pack, session);

    const pack_status = pack.accept_process;

    const payload: UserAcceptedDto = {
      sessions: pack.member_session_ids,
      members: pack_status.members,
      accepted: pack_status.accepted,
    };
    this.notification.user_accepted_notification(client, payload);
    if (pack.isAccepted()) {
      await this.beginGame(pack);
    }
  }

  private async beginGame(pack: GamePackDto) {
    pack.setStage();
    const lobby = await this.gameLobby.create_game_lobby(pack);
    if (lobby) {
      await this.packRedis.update_pack(lobby.pack_data);
      const request_to_start = this.gameService.send(
        RpcHandlers.Games.START_DEBATE,
        {
          pack: pack.pack_identity,
          stage: pack.data.stage.position,
        },
      );
      await firstValueFrom(request_to_start);

      this.notification.game_ready(pack.member_session_ids, lobby.lobby_data);
      this.notification.send_game_notification(pack, ESessionStatus.inGame);
    } else {
      throw new WsException({
        type: ERROR_GAME__CANT_START,
        message: 'Cant create game',
        sessions: pack.member_session_ids,
      });
    }
  }

  private async getPack(session: SocketSessionData) {
    const pack = await this.packRedis.getPack(session.data.pack);

    if (!pack || pack.data.status !== EGamePackStatus.agreement) {
      throw new WsException({ type: ERROR_GAME__CANT_START });
    }
    return pack;
  }

  private async setAccept(pack: GamePackDto, session: SocketSessionData) {
    const status = pack.setAccept(session.session_id);

    if (!status) {
      throw new WsException({ type: ERROR_GAME__CANT_START });
    }
    return await this.packRedis.update_pack(pack.data);
  }
}
