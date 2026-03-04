import { MicroservicesBootstrap, UserEntity } from '@app/common';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { tap, catchError, of } from 'rxjs';

import { Server } from 'socket.io';
import { MemorySessionStore } from './sessions/ws.session';
import { SystemSocketNotifyDto } from '../dto/system-socket.dto';
import { NotificationRepository } from '../entities/notifications.repository';
import { NotificationStatusEnum } from '../entities/notifications.enums.dto';
import { PersonalSocketNotifyDto } from '../dto/invite-socket.dto';

@Injectable()
export class SystemAuthGatewayService {
  public server: Server | any;

  public initService(server: Server) {
    this.server = server;
  }

  constructor(
    @Inject(MicroservicesBootstrap.Names.AUTH_SERVICE)
    private readonly authClient: ClientProxy,
    private readonly sessionStore: MemorySessionStore,
    private readonly notificationRepository: NotificationRepository,
  ) {}

  createSession(jwt: string, client: any) {
    const sessionID = client.handshake.headers?.sessionid;
    const sub = this.authClient
      .send('authenticate', {
        Authentication: jwt,
      })
      .pipe(
        tap((res: UserEntity) => {
          if (sessionID) {
            const current_session = this.sessionStore.getSession(+sessionID);
            if (current_session) {
              client.sessionID = sessionID;
              client.userName = res.nickname;
              client.emit('session', {
                sessionID: client.sessionID,
                userID: client.sessionID,
              });
              client.join(client.sessionID);
              sub.unsubscribe();
              return;
            }
          }
          this.sessionStore.setSession(+res.id, res);
          client.sessionID = res.id;
          client.userName = res.nickname;
          client.emit('session', {
            sessionID: client.sessionID,
            userID: res.id,
          });
          client.join(client.sessionID);
          sub.unsubscribe();
        }),
        catchError(() => {
          client.emit('error', {
            status: 'Invalid Token',
          });
          client.disconnect();
          sub.unsubscribe();
          return of(false);
        }),
      )
      .subscribe();
  }

  sendSystemNotify(data: SystemSocketNotifyDto) {
    this.server
      .to(data.user.id)
      .emit('system', { ...data, user: data.user.id });
  }

  async sendPersonalNotify(data: PersonalSocketNotifyDto) {
    //const check_client = await this.server.in(data.to.id).allSockets();
    this.notificationRepository.create({
      type: data.type,
      user_id: data.to.id,
      status: NotificationStatusEnum.OPEN,
      created_at: new Date(),
      data: { nickname: data.from.nickname, id: data.from.id },
      message: data.message ? data.message : null,
    });
    this.server.to(data.to.id).emit('personal_notification', {
      type: data.type,
      nickname: data.from.nickname,
      id: data.from.id,
      avatar: data.from?.avatar,
      message: data.message ? data.message : null,
    });
    return;
  }
}
