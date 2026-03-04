import { Injectable } from '@nestjs/common';
import { OnGateway } from '@ws/session/gateway/on.gateway';
import { NotificationData } from '../../../contracts/notify.contracts';
import { GAME_NAMESPACE } from '../constants/games.constants';
import {
  ACCEPT_REQUEST,
  BACK_TO_QUEUE,
  BANNED_MAP,
  DECLINE_STATUS,
  GAME_CANCELED,
  GAME_PACK,
  GAME_READY,
  NOTIFICATION_EVENT,
  QUEUE_NOTIFY,
  RESULT_FINISHED,
  SERVER_FINISHED,
  SERVER_STARTED,
  SERVER_STARTS,
  USER_ACCEPTED,
} from '../constants/notify.constants';
import {
  AcceptRequestDto,
  QueueStatusDto,
  UserAcceptedDto,
} from '../dto/notification.dto';
import { SocketWithSessionData, WsSessionService } from '@ws/session';
import { TClientPackStatus, TransformPackData } from '../types/pack.types';
import { TStage } from '@app/common';
import { GamePackDto } from '../dto/pack/pack.dto';
import { NotifyRating } from '../types/server.types';
import { ESessionStatus } from '@ws/session/dto/session.dto';

@Injectable()
export class NotificationGameService {
  constructor(
    private readonly onGetaway: OnGateway,
    private readonly sessionService: WsSessionService,
  ) {}

  private notification_data(type: string, data: any): NotificationData {
    return {
      type: type,
      data: data,
    };
  }

  public game_status(payload: QueueStatusDto) {
    this.onGetaway.server
      .of(GAME_NAMESPACE)
      .to(payload.sessionIds)
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(QUEUE_NOTIFY, {
          ids: payload.sessionIds,
          status: payload.status,
        }),
      );
  }

  public send_accept_request(payload: AcceptRequestDto) {
    this.onGetaway.server
      .of(GAME_NAMESPACE)
      .to(payload.sessions)
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(ACCEPT_REQUEST, { status: true, members: payload.sessions.length }),
      );
  }

  public send_decline_notification(payload: AcceptRequestDto) {
    this.onGetaway.server
      .of(GAME_NAMESPACE)
      .to(payload.sessions)
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(DECLINE_STATUS, {
          message: 'Игра не состоялась',
        }),
      );
  }

  public send_game_canceled_notification(payload: AcceptRequestDto) {
    this.onGetaway.server
      .of(GAME_NAMESPACE)
      .to(payload.sessions)
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(GAME_CANCELED, {
          message: 'Игра не состоялась',
        }),
      );
  }

  public send_back_to_queue_notification(payload: AcceptRequestDto) {
    this.onGetaway.server
      .of(GAME_NAMESPACE)
      .to(payload.sessions)
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(BACK_TO_QUEUE, {
          message: 'Вы возвращениы в очередь',
        }),
      );
  }

  public user_accepted_notification(
    client: SocketWithSessionData,
    payload: UserAcceptedDto,
  ) {
    client.to(payload.sessions).emit(
      NOTIFICATION_EVENT,
      this.notification_data(USER_ACCEPTED, {
        user_id: client.user_id,
        members: payload.members,
        accepted: payload.accepted,
      }),
    );
  }

  public send_pack(client: SocketWithSessionData, payload: TClientPackStatus) {
    client.emit(NOTIFICATION_EVENT, this.notification_data(GAME_PACK, payload));
  }

  public game_ready(sessions: string[], payload: TransformPackData) {
    this.onGetaway.server
      .of(GAME_NAMESPACE)
      .to(sessions)
      .emit(NOTIFICATION_EVENT, this.notification_data(GAME_READY, payload));
  }

  public ban_map_notification(
    sessions: string[],
    payload: { map: string; stage: TStage },
  ) {
    this.onGetaway.server
      .of(GAME_NAMESPACE)
      .to(sessions)
      .emit(NOTIFICATION_EVENT, this.notification_data(BANNED_MAP, payload));
  }

  public server_starts(sessions: string[], stage: TStage) {
    this.onGetaway.server
      .of(GAME_NAMESPACE)
      .to(sessions)
      .emit(NOTIFICATION_EVENT, this.notification_data(SERVER_STARTS, stage));
  }

  public server_started(sessions: string[], credentionals: any) {
    this.onGetaway.server
      .of(GAME_NAMESPACE)
      .to(sessions)
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(SERVER_STARTED, credentionals),
      );
  }

  public server_finished(sessions: string[], payload: GamePackDto) {
    this.onGetaway.server
      .of(GAME_NAMESPACE)
      .to(sessions)
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(SERVER_FINISHED, payload),
      );
  }

  public result_finished(sessions: string[], payload: NotifyRating) {
    this.onGetaway.server
      .of(GAME_NAMESPACE)
      .to(sessions)
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(RESULT_FINISHED, payload),
      );
  }

  async send_game_notification(pack: GamePackDto, status: ESessionStatus) {
    const sessions = await this.sessionService.getSessions(
      pack.member_session_ids,
    );
    let friend_array = [];
    const sess = [];
    for (const session of sessions) {
      friend_array = friend_array.concat(session.frindlistRooms());
      sess.push(session.session_id);
    }

    this.game_status({
      sessionIds: [...new Set(friend_array)].concat(sess),
      status: status,
    });
  }
}
