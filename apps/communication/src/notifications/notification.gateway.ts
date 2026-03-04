import { WebSocketGateway } from '@nestjs/websockets';
import { OnGateway } from '@ws/session/gateway/on.gateway';
import { Server } from 'socket.io';

@WebSocketGateway({
  namespace: 'notifications',
})
export class NotificationGateway {
  constructor(private readonly onGateway: OnGateway) {}

  async afterInit(server: Server) {
    await this.onGateway.afterInit(server);
  }
}
