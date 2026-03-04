import { CommunicationRpc, MicroservicesBootstrap } from '@app/common';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { WsSessionService } from '@ws/session';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { WsSessionSystemService } from '@ws/session/main/session-system.service';
import { Redis } from 'ioredis';

@Injectable()
export class RedisOfflineSub {
  constructor(
    @Inject(MicroservicesBootstrap.Names.COMMUNICATION_SERVICE)
    private readonly communication: ClientProxy,
    private readonly session: WsSessionService,
    private sessionSystemService: WsSessionSystemService,
  ) {}

  private logger = new Logger(RedisOfflineSub.name);

  public async subscribe(sub: Redis) {
    sub.psubscribe('__key*__:offline:*', (err, count) => {
      if (err) {
        this.logger.error('Error subscribe to Redis offline:', err);
        return;
      }
      this.logger.log(`Subscription set "offline". Count: ${count}.`);
    });
    sub.on('pmessage', async (pattern, channel, message) => {
      if (message === 'expired') {
        const id = channel.split(':')[2];
        if (id) {
          const session = await this.session.getSession(id);
          if (!session) {
            return;
          }
          await this.after_disconnect(session);
          this.communication.emit(
            CommunicationRpc.Public.OFFLINE_UPDATE,
            session.session_id,
          );
        }
      }
    });
  }

  private async after_disconnect(session: SocketSessionData) {
    if (session.data) {
      session.data.connected = false;
      await this.session.setSession(session.session_id, session.data);
      this.sessionSystemService.decrOnline();
    }
  }
}
