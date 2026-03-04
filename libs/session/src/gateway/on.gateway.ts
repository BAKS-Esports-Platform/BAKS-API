import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { SocketMiddleware } from '@ws/session/middleware/session.middleware';
import { SocketWithSessionData } from '../contracts';
import { WsSessionService } from '../main/session.service';
import { SystemEventsService } from './system-events.service';
import { WsSessionSystemService } from '../main/session-system.service';

@Injectable()
export class OnGateway
  implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
{
  constructor(
    private readonly middleware: SocketMiddleware,
    private readonly session: WsSessionService,
    private readonly systemEvents: SystemEventsService,
    private readonly sessionSystemService: WsSessionSystemService,
  ) {}

  public server: Server;

  async afterInit(server: Server) {
    this.middleware.setConnectionMiddleware(server);
  }
  async handleConnection(client: SocketWithSessionData, ...args: any[]) {
    const user_id = client.user_id.toString();
    const session = await this.session.getSession(user_id);
    this.systemEvents.sessionEvent(client, session);
    this.systemEvents.connectedEvent(this.server, session);
    this.systemEvents.friendlistEvent(user_id, this.server, client.friend_list);
    delete client.friend_list;
    const matched = await this.check_user_to_namespaces(user_id);
    if (matched <= 1) {
      await this.sessionSystemService.remove_offline(user_id);
    }
    this.systemEvents.hasRequestsEvent(user_id, this.server);
  }
  async handleDisconnect(client: SocketWithSessionData) {
    const user_id = client.user_id?.toString();
    const matchingSockets = await this.check_user_to_namespaces(user_id);
    const isDisconnected = matchingSockets === 0;

    if (isDisconnected) {
      this.sessionSystemService.init_offline(user_id);
    }
  }

  public async fetchSockets(namespace: string, room: string | string[]) {
    return await this.server.of(namespace).in(room).fetchSockets();
  }
  private async check_user_to_namespaces(id: string): Promise<number> {
    const sockets = await this.fetchSockets('/', id);
    return sockets.length;
  }
}
