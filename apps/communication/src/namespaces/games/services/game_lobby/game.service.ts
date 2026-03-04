import { Inject, Injectable } from '@nestjs/common';
import { WsSessionService } from '@ws/session';
import { EGamePackStatus, GAMES_SERVICE, RpcHandlers } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { OnGateway } from '@ws/session/gateway/on.gateway';
import { GAME_NAMESPACE } from '../../constants/games.constants';
import { GamePackDto } from '../../dto/pack/pack.dto';
import { GameLobbyDto } from '../../dto/pack/game_lobby.dto';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class GameLobbyService {
  constructor(
    @Inject(GAMES_SERVICE) private readonly gameService: ClientProxy,
    private readonly sessionService: WsSessionService,
    private readonly gateway: OnGateway,
  ) {}

  public async create_game_lobby(pack: GamePackDto): Promise<GameLobbyDto> {
    const sessions = await this.gateway.fetchSockets(
      GAME_NAMESPACE,
      pack.member_session_ids,
    );
    const session_ids_all = sessions.map((s: any) => s.user_id.toString());
    const session_ids = [...new Set(session_ids_all)];
    if (!pack.canCreateGameLobby(session_ids)) {
      // все ли в сети
      const gameCancelRequest = this.gameService.send(
        RpcHandlers.Games.GAME_CANCELED,
        {
          packId: pack.data.identity,
        },
      );
      await firstValueFrom(gameCancelRequest);
      return null;
    }

    const members = await this.sessionService.getSessions(
      pack.member_session_ids,
    );
    const lobby = new GameLobbyDto(pack.data, members);
    lobby.lobby_status = EGamePackStatus.debate;
    this.gameService.emit(RpcHandlers.Games.DELETE_PACK_HEAP, {
      pack: lobby.pack_data.identity,
    });
    const update_session_queue = members.map((s) => {
      s.start_game();
      return s;
    });
    await this.sessionService.setMultipleSessions(update_session_queue);
    return lobby;
  }
}
