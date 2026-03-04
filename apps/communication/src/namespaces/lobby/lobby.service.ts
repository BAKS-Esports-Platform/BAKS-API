import { Injectable } from '@nestjs/common';
import { CreateLobbyDto } from './dto/create.dto';
import { SocketWithSessionData } from '@ws/session';
import { RemoveLobbyService } from './services/remove.service';
import { CreateLobbyService } from './services/create.service';
import { InviteToLobbyDto } from './dto/invite.dto';
import { InviteLobbyService } from './services/invite.service';
import { InviteDto } from './dto/accept.dto';
import { KickLobbyService } from './services/kick.service';
import { KickDto } from './dto/kick.dto';
import { ChangeLobbyOwnerService } from './services/change_owner.service';

@Injectable()
export class LobbyService {
  constructor(
    private readonly removeLobbyService: RemoveLobbyService,
    private readonly craeteLobbyService: CreateLobbyService,
    private readonly inviteLobbyService: InviteLobbyService,
    private readonly kickLobbyService: KickLobbyService,
    private readonly changeOwnerService: ChangeLobbyOwnerService,
  ) {}

  async create_lobby(client: SocketWithSessionData, data: CreateLobbyDto) {
    await this.craeteLobbyService.create_lobby(client, data);
  }

  async remove_lobby(client: SocketWithSessionData) {
    await this.removeLobbyService.remove_lobby(client);
  }

  async invite_to_lobby(client: SocketWithSessionData, data: InviteToLobbyDto) {
    await this.inviteLobbyService.invite_to_lobby(client, data);
  }

  async accept_invite(client: SocketWithSessionData, data: InviteDto) {
    await this.inviteLobbyService.accept(client, data);
  }

  async decline_invite(client: SocketWithSessionData, data: InviteDto) {
    await this.inviteLobbyService.decline(client, data);
  }

  async kick_from_lobby(client: SocketWithSessionData, data: KickDto) {
    await this.kickLobbyService.kick_from_lobby(client, data);
  }

  async change_owner(client: SocketWithSessionData, data: KickDto) {
    await this.changeOwnerService.change_owner(client, data);
  }
}
