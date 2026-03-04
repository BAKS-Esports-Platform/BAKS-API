import { UseGuards } from '@nestjs/common';
import {
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
} from '@nestjs/websockets';
import { SocketWithSessionData } from '@ws/session';
import { OnGateway } from '@ws/session/gateway/on.gateway';
import { Server } from 'socket.io';
import { GAME_NAMESPACE } from './constants/games.constants';
import { AcceptService } from './services/actions/accept.service';
import { DeclineService } from './services/actions/decline.service';
import { ConnectionGameService } from './services/connection.service';
import { BanMapGuard } from './guard/ban_map.guard';
import { BanMapWithSessionAndPack } from './dto/ban_map.dto';
import { BanService } from './services/actions/ban.service';

@WebSocketGateway({
  namespace: GAME_NAMESPACE,
})
export class GamesGateway implements OnGatewayConnection {
  constructor(
    private readonly onGateway: OnGateway,
    private readonly acceptService: AcceptService,
    private readonly declineService: DeclineService,
    private readonly connectionService: ConnectionGameService,
    private readonly banService: BanService,
  ) {}

  @SubscribeMessage('game:accept')
  async acceptGame(client: SocketWithSessionData) {
    return await this.acceptService.accept(client);
  }

  @SubscribeMessage('game:decline')
  async declineGame(client: SocketWithSessionData) {
    return this.declineService.decline(client);
  }

  @UseGuards(BanMapGuard)
  @SubscribeMessage('game:ban_map')
  async banMap(client: SocketWithSessionData, data: BanMapWithSessionAndPack) {
    return await this.banService.ban_map(data);
  }

  async afterInit(server: Server) {
    await this.onGateway.afterInit(server);
  }

  handleConnection(client: SocketWithSessionData) {
    this.connectionService.connection(client);
  }
}
