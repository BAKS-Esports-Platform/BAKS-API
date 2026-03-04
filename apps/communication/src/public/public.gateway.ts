import { WebSocketGateway } from '@nestjs/websockets';
import { SocketWithSessionData } from '@ws/session';
import { WsSessionSystemService } from '@ws/session/main/session-system.service';
import { PUBLIC_NAMESPACE } from './constants/public.constants';

@WebSocketGateway({
  namespace: PUBLIC_NAMESPACE,
})
export class PublicGateway {
  constructor(private readonly systemService: WsSessionSystemService) {}

  async handleConnection(client: SocketWithSessionData) {
    const online = await this.systemService.getOnline();
    client.emit('system:online', online);
  }
}
