import { Injectable } from '@nestjs/common';
import { WsSessionService, SocketWithSessionData } from '@ws/session';
import { WsLobbyService } from '@ws/session/main/session-lobby.service';
import { NotificationLobbyService } from './notification.service';
import { InviteToLobbyDto } from '../dto/invite.dto';
import { WsInvitesService } from '@ws/session/main/session-invites.service';
import { TRtInvite } from '@ws/session/contracts/rt-invite.interface';
import { InviteDto } from '../dto/accept.dto';
import { WsException } from '@nestjs/websockets';
import { ErrorTypeEnum } from '@ws/session/dto/error/error.type';
import { MembersLobbyService } from './members.service';
import { RemoveLobbyService } from './remove.service';

@Injectable()
export class InviteLobbyService {
  constructor(
    private readonly lobbyRedisService: WsLobbyService,
    private readonly sessionRedisService: WsSessionService,
    private readonly notificationLobbyService: NotificationLobbyService,
    private readonly invitesService: WsInvitesService,
    private readonly membersSessionService: MembersLobbyService,
    private readonly removeLobbyService: RemoveLobbyService,
  ) {}

  async invite_to_lobby(client: SocketWithSessionData, data: InviteToLobbyDto) {
    const session = await this.sessionRedisService.getSession(
      client.user_id.toString(),
    );
    const lobby = await this.lobbyRedisService.get_lobby(session.lobby_id);

    const invites = await this.invitesService.get_invites(data.to);
    if (invites.get_invites_by_identity(lobby.lobby_id).length > 0) {
      throw new WsException({
        type: ErrorTypeEnum.invite_exist,
        message: 'The user has already been invited to this lobby.',
        data: invites.get_invite(lobby.lobby_id, client.user_id.toString())?.t,
      });
    }

    const payload: TRtInvite = {
      from: session.session_id,
      identity: lobby.lobby_id,
      to: data.to,
      game: lobby.game,
      t: new Date(),
    };

    await this.invitesService.set_invite(data.to, payload);
    payload.from = {
      nickname: session.data.nickname,
      avatar: session.data.avatar,
      id: session.session_id,
    };
    this.notificationLobbyService.invite_to_lobby(client, payload);
    await this.invitesService.get_invites(data.to);
  }

  async accept(client: SocketWithSessionData, data: InviteDto) {
    const lobby = await this.lobbyRedisService.get_lobby(data.identity);
    const session = await this.sessionRedisService.getSession(
      client.user_id.toString(),
    );

    if (session.inLobby) {
      await this.removeLobbyService.remove_lobby(client);
    }

    const invites = await this.invitesService.get_invites(
      client.user_id.toString(),
    );
    const invite = invites.get_invite(data.identity, data.user);

    if (!invite) {
      throw new WsException({
        type: ErrorTypeEnum.invite_not_found,
        message: 'Invite not found.',
      });
    }

    //REVIEW - транзакции надо сделать нам.
    session.lobby_id = lobby.lobby_id;
    await this.sessionRedisService.setSession(session.session_id, session.data);

    lobby.add_member(session.session_id);
    await this.lobbyRedisService.set_lobby(lobby.lobby);
    const with_sessions =
      await this.membersSessionService.set_members_session(lobby);

    this.notificationLobbyService.my_lobby(client, with_sessions);
    this.notificationLobbyService.new_member_event(lobby, session.saftyData());
    this.notificationLobbyService.tell_friends_that_im_in_the_lobby(
      session.session_id,
      session.frindlistRooms(),
    );

    client.join(lobby.lobby_id);

    await this.invitesService.remove_invite_multiple(
      session.session_id,
      invites.all_invites,
    );
  }

  async decline(client: SocketWithSessionData, data: InviteDto) {
    const session = await this.sessionRedisService.getSession(
      client.user_id.toString(),
    );

    const invite = await this.invitesService.get_invite(
      client.user_id.toString(),
      data,
    );

    if (!invite) {
      throw new WsException({
        type: ErrorTypeEnum.invite_not_found,
        message: 'Invite not found.',
      });
    }
    this.notificationLobbyService.decline_event(client, {
      to: data.user,
      from: session.session_id,
    });
    await this.invitesService.remove_invite(session.session_id, invite);
  }
}
