import { Injectable } from '@nestjs/common';
import { WsSessionService } from '@ws/session';
import { OnGateway } from '@ws/session/gateway/on.gateway';
import { SystemEventsService } from '@ws/session/gateway/system-events.service';
import { KickLobbyService } from '../namespaces/lobby/services/kick.service';

@Injectable()
export class OfflineService {
  constructor(
    private readonly gataway: OnGateway,
    private readonly session: WsSessionService,
    private readonly kickLobbyService: KickLobbyService,
    private readonly systemEvents: SystemEventsService,
  ) {}

  async diconnected(session_id: string) {
    const session = await this.session.getSession(session_id);
    if (!session) {
      return;
    }
    this.systemEvents.disconnectedEvent(this.gataway.server, session);
    await this.kickLobbyService.kick_after_disconnect(session);
  }
}
