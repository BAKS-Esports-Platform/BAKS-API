import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { SystemAuthGatewayService } from './notification-auth.service';

@WebSocketGateway({ namespace: 'system-auth', cors: { origin: '*' } })
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
{
  constructor(private readonly systemAuthService: SystemAuthGatewayService) {}

  @WebSocketServer()
  server: Server | any;

  @SubscribeMessage('message')
  handleMessage(client: any, payload: any): string {
    this.systemAuthService.server.to(7).emit('system', {
      sessionID: client.sessionID,
      userName: client.userName,
    });
    return 'Hello world!';
  }

  // ####################################################### EMITTER;
  handleDisconnect(client: any) {
    //console.log(client, 'disconnect');
  }
  async handleConnection(client: any, ...args: any[]) {
    const jwt = client.handshake.headers?.authentication;
    if (!jwt) {
      return client.disconnect();
    }
    this.systemAuthService.createSession(jwt, client);
  }

  afterInit(server: Server) {
    this.systemAuthService.initService(server);
  }
}
