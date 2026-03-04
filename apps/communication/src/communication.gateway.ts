import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
} from '@nestjs/websockets';
import { SocketWithSessionData, WsSessionService } from '@ws/session';
import { OnGateway } from '@ws/session/gateway/on.gateway';
import { Server } from 'socket.io';
import { GamesService } from './namespaces/games/games.service';

@WebSocketGateway()
export class CommunicationGateway
  implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
{
  constructor(
    private readonly onGateway: OnGateway,
    private readonly gameService: GamesService,
    private readonly session: WsSessionService,
  ) {}

  async handleConnection(client: SocketWithSessionData, ...args: any[]) {
    const user_id = client.user_id.toString();
    const session = await this.session.getSession(user_id);
    if (session) {
      await this.gameService.restoreGameSearch(session);
    }
    return await this.onGateway.handleConnection(client, ...args);
  }

  async handleDisconnect(client: SocketWithSessionData) {
    return await this.onGateway.handleDisconnect(client);
  }

  async afterInit(server: Server) {
    await this.onGateway.afterInit(server);
    this.onGateway.server = server;
  }
}
