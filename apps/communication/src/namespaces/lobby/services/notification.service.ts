import { Injectable } from '@nestjs/common';
import { LobbyData } from '@ws/session/dto/lobby.dto';
import {
  LOBBY_INVITE,
  LEAVE_NOTIFY,
  NEW_LOBBY_CREATED,
  NEW_MEMBER_NOTIFY,
  NEW_OWNER_NOTIFY,
  NOTIFICATION_EVENT,
  DECLINE_INVITE,
  KICK_INVITE,
  MY_INVITES,
  I_LEFT,
  FRIEND_LEFT_FROM_LOBBY,
  FRIEND_CREATE_LOBBY,
} from '../constants/notify.constants';
import { OnGateway } from '@ws/session/gateway/on.gateway';
import { LOBBY_NAMESPACE } from '../constants/lobby.constants';
import { SocketWithSessionData } from '@ws/session';
import { TRtInvite } from '@ws/session/contracts/rt-invite.interface';
import { NotificationData } from '../../../contracts/notify.contracts';

@Injectable()
export class NotificationLobbyService {
  constructor(private readonly onGetaway: OnGateway) {}

  private notification_data(type: string, data: any): NotificationData {
    return {
      type: type,
      data: data,
    };
  }

  public my_lobby(client: SocketWithSessionData, lobby: LobbyData) {
    this.onGetaway.server
      .of(LOBBY_NAMESPACE)
      .to(client.user_id.toString())
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(NEW_LOBBY_CREATED, lobby.lobby),
      );
  }

  public my_invites(client: SocketWithSessionData, invites: TRtInvite[]) {
    client.emit(
      NOTIFICATION_EVENT,
      this.notification_data(MY_INVITES, invites),
    );
  }

  public leave_member_event(lobby: LobbyData, member: string) {
    this.onGetaway.server
      .of(LOBBY_NAMESPACE)
      .to(lobby.lobby_id)
      .emit(NOTIFICATION_EVENT, this.notification_data(LEAVE_NOTIFY, member));
  }

  public new_owner_event(lobby: LobbyData) {
    this.onGetaway.server
      .of(LOBBY_NAMESPACE)
      .to(lobby.lobby_id)
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(NEW_OWNER_NOTIFY, lobby.owner),
      );
  }

  public new_member_event(lobby: LobbyData, member: any) {
    this.onGetaway.server
      .of(LOBBY_NAMESPACE)
      .to(lobby.lobby_id)
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(NEW_MEMBER_NOTIFY, member),
      );
  }

  public invite_to_lobby(client: SocketWithSessionData, payload: any) {
    client.broadcast
      .to(payload.to)
      .emit(NOTIFICATION_EVENT, this.notification_data(LOBBY_INVITE, payload));
  }

  public decline_event(client: SocketWithSessionData, payload: any) {
    client.broadcast
      .to(payload.to)
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(DECLINE_INVITE, payload.from),
      );
  }

  public kick_event(client_id: string, identity: string) {
    this.onGetaway.server
      .of(LOBBY_NAMESPACE)
      .to(client_id)
      .emit(NOTIFICATION_EVENT, this.notification_data(KICK_INVITE, identity));
  }

  public i_left_from_my_l(client: SocketWithSessionData) {
    client
      .to(client.user_id.toString())
      .emit(NOTIFICATION_EVENT, this.notification_data(I_LEFT, true));
  }

  public tell_friends_that_im_not_in_the_lobby(
    user_id: string,
    friend_rooms: string[],
  ) {
    this.onGetaway.server
      .of(LOBBY_NAMESPACE)
      .to(friend_rooms)
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(FRIEND_LEFT_FROM_LOBBY, +user_id),
      );
  }

  public tell_friends_that_im_in_the_lobby(
    user_id: string,
    friend_rooms: string[],
  ) {
    this.onGetaway.server
      .of(LOBBY_NAMESPACE)
      .to(friend_rooms)
      .emit(
        NOTIFICATION_EVENT,
        this.notification_data(FRIEND_CREATE_LOBBY, +user_id),
      );
  }
}
