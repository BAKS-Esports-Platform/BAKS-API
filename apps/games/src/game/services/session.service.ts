import { CommunicationRpc, MicroservicesBootstrap } from '@app/common';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { WsSessionService } from '@ws/session';
import { ESessionStatus, SocketSessionDto } from '@ws/session/dto/session.dto';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { RedisTransactionService } from '../../@redis/transaction.service';
import { QueueStatusDto } from '../../game/dto/rpc.dto';
import { GamePackDto } from '../../game/dto/pack/pack.dto';

@Injectable()
export class SessionGameService {
  constructor(
    private readonly session: WsSessionService,
    private readonly redisTransactions: RedisTransactionService,
    @Inject(MicroservicesBootstrap.Names.COMMUNICATION_SERVICE)
    private readonly communication: ClientProxy,
  ) {}

  public update_session_status(
    sessions: SocketSessionDto[],
    status: ESessionStatus,
  ) {
    for (const session of sessions) {
      session.status = status;
      this.session.setSession(session.id.toString(), session);
    }

    const friends_set = new Set();
    for (const session of sessions) {
      for (const friend of session.friendlist) {
        friends_set.add(friend.toString());
      }
    }
    const payload: QueueStatusDto = {
      sessionIds: Array.from(friends_set) as string[],
      status: status,
    };

    this.communication.emit(CommunicationRpc.Games.GAME_QUEUE_STATUS, payload);
  }

  public async updateSessionsStatus(
    sessions: SocketSessionData[],
    status: ESessionStatus,
  ): Promise<void> {
    const friends = new Set(
      ...sessions.map((session) => session.frindlistRooms()),
    );
    const updatedSessions: SocketSessionData[] = sessions.map((session) => {
      session.data.status = status;
      return session;
    });
    await this.session.setMultipleSessions(updatedSessions);

    const payload: QueueStatusDto = {
      sessionIds: Array.from(friends),
      status: status,
    };

    this.communication.emit(CommunicationRpc.Games.GAME_QUEUE_STATUS, payload);
  }

  public async updateSessionPackValue(
    sessions: SocketSessionData[],
    value: string,
  ) {
    const _sessions = sessions.map((session) => {
      session.data.pack = value;
      return session;
    });
    await this.session.setMultipleSessions(_sessions);
  }

  public async update_session_pack_tournament(
    sessions: SocketSessionData[],
    value: string,
  ) {
    const session_update = sessions.map((s) => {
      s.data.pack = value;
      return s;
    });
    await this.session.setMultipleSessions(session_update);
  }

  public async cancelGameRedisUpdateData(pack: GamePackDto): Promise<boolean> {
    const sessions = await this.session.getSessions(pack.member_session_ids);
    const updateSessions = sessions.map((session: SocketSessionData) => {
      session.finish_game();
      return session;
    });
    if (updateSessions.length === 0) {
      return false;
    }
    await this.redisTransactions.updateCloseGameRedisData(updateSessions, pack);
  }
}
