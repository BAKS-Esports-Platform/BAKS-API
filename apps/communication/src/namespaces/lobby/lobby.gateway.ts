import { UseGuards, UseInterceptors } from '@nestjs/common';
import {
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
} from '@nestjs/websockets';
import { SocketWithSessionData } from '@ws/session';
import { OnGateway } from '@ws/session/gateway/on.gateway';
import { Server } from 'socket.io';
import { LobbyService } from './lobby.service';
import { CreateLobbyDto } from './dto/create.dto';
import { IsMemberGuard } from './guards/is_member.guard';
import { LOBBY_NAMESPACE } from './constants/lobby.constants';
import { ClearLobbyGuard } from './guards/clear_lobby.guard';
import { InviteToLobbyDto } from './dto/invite.dto';
import { MaxMembersInLobbyGuard } from './guards/max_members.guard';
import { CommunicationWsGuard } from 'apps/communication/guards/communication.guard';
import { ConnectLobbyService } from './services/connection.service';
import { InviteLobbyGuard } from './guards/invite.guard';
import { InviteDto } from './dto/accept.dto';
import { IsOwnerGuard } from './guards/is_owner.guard';
import { KickDto } from './dto/kick.dto';
import { BanMapDto } from './dto/ban_map.dto';
import { WsDto } from '../../system/decorators/ws-dto.decorator';
import { WsValidationInterceptor } from '../../system/interceptors/ws-validation.interceptor';

@WebSocketGateway({
  namespace: LOBBY_NAMESPACE,
})
@UseInterceptors(new WsValidationInterceptor())
export class LobbyGateway implements OnGatewayConnection {
  constructor(
    private readonly lobbyService: LobbyService,
    private readonly onGateway: OnGateway,
    private readonly connectionLobby: ConnectLobbyService,
  ) {}

  @UseGuards(ClearLobbyGuard)
  @SubscribeMessage('lobby:create')
  @WsDto(CreateLobbyDto)
  async create_lobby(client: SocketWithSessionData, data: CreateLobbyDto) {
    this.lobbyService.create_lobby(client, data);
  }

  @UseGuards(IsMemberGuard)
  @SubscribeMessage('lobby:remove')
  async remove_lobby(client: SocketWithSessionData) {
    this.lobbyService.remove_lobby(client);
  }

  @UseGuards(
    MaxMembersInLobbyGuard,
    CommunicationWsGuard,
    InviteLobbyGuard,
  )
  @SubscribeMessage('lobby:invite')
  @WsDto(InviteToLobbyDto)
  async invite_to_lobby(client: SocketWithSessionData, data: InviteToLobbyDto) {
    await this.lobbyService.invite_to_lobby(client, data);
  }

  @UseGuards(MaxMembersInLobbyGuard)
  @SubscribeMessage('lobby:accept')
  @WsDto(InviteDto)
  async accept_lobby(client: SocketWithSessionData, data: InviteDto) {
    await this.lobbyService.accept_invite(client, data);
  }

  @SubscribeMessage('lobby:decline')
  @WsDto(InviteDto)
  async decline_lobby(client: SocketWithSessionData, data: InviteDto) {
    await this.lobbyService.decline_invite(client, data);
  }

  @UseGuards(IsOwnerGuard)
  @SubscribeMessage('lobby:kick')
  @WsDto(KickDto)
  async kick_from_lobby(client: SocketWithSessionData, data: KickDto) {
    await this.lobbyService.kick_from_lobby(client, data);
  }

  @UseGuards(IsOwnerGuard)
  @SubscribeMessage('lobby:change_owner')
  @WsDto(KickDto)
  async change_owner(client: SocketWithSessionData, data: KickDto) {
    await this.lobbyService.change_owner(client, data);
  }

  async afterInit(server: Server) {
    await this.onGateway.afterInit(server);
  }

  handleConnection(client: SocketWithSessionData) {
    this.connectionLobby.connection(client);
  }
}
