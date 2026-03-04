import { Injectable, Logger } from '@nestjs/common';
import { Server } from 'socket.io';
import { WsSessionService } from '../main/session.service';
import { WsSessionSystemService } from '../main/session-system.service';
import { SystemEventsService } from '../gateway/system-events.service';
import { Redis } from 'ioredis';
import { SocketSessionData } from '../dto/session.data';

@Injectable()
export class DisconnectSystemService {
  constructor(
    private readonly session: WsSessionService,
    private readonly sessionSystemService: WsSessionSystemService,
    private readonly systemEvents: SystemEventsService,
  ) {}

  private readonly logger = new Logger(DisconnectSystemService.name);

  public async subscribe_redis_offline(
    sub: Redis,
    server: Server,
    callback?: any,
  ) {
    sub.psubscribe('__key*__:offline:*', (err, count) => {
      if (err) {
        this.logger.error('Error subscribe to Redis offline:', err);
        return;
      }
      this.logger.log(`Subscription set "offline". Count: ${count as string}.`);
    });
    sub.on('pmessage', async (pattern, channel, message) => {
      if (message === 'expired') {
        const id = channel.split(':')[2];
        if (id) {
          const session = await this.session.getSession(id);
          await this.after_disconnect(session, server);

          if (typeof callback == 'function') {
            callback(session);
          }
        }
      }
    });
  }

  private async after_disconnect(session: SocketSessionData, server: Server) {
    if (session.data) {
      session.data.connected = false;
      await this.session.setSession(session.session_id, session.data);
      this.sessionSystemService.decrOnline();
      this.systemEvents.disconnectedEvent(server, session);
    }
  }
}
