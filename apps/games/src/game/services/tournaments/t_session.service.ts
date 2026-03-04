import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { WsSessionService } from '@ws/session';
import { MicroservicesBootstrap } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, of, firstValueFrom } from 'rxjs';
import { ESessionStatus, SocketSessionDto } from '@ws/session/dto/session.dto';
import { SocketSessionData } from '@ws/session/dto/session.data';

@Injectable()
export class TournamentSessionService {
  constructor(
    private readonly session: WsSessionService,
    @Inject(MicroservicesBootstrap.Names.AUTH_SERVICE)
    private readonly authService: ClientProxy,
  ) {}

  public async createTournamentMemberSession(
    users: string[],
  ): Promise<SocketSessionData[]> {
    const members_info_request = this.authService
      .send('take_users_info', {
        user: users.map((x) => +x),
        fields: ['nickname', 'avatar', 'steam_id', 'slug'],
      })
      .pipe(
        catchError(() => {
          return of(null);
        }),
      );
    const sessions = await firstValueFrom(members_info_request);
    if (!sessions) {
      throw new BadRequestException({
        status: 'SESSION_ERROR',
        message: 'Не удалось создать сессии.',
      });
    }
    const session_data = [];
    for (const session of sessions) {
      const new_session = new SocketSessionDto();
      new_session.id = session.id;
      new_session.nickname = session.nickname;
      new_session.avatar = session.avatar;
      new_session.connected = false;
      new_session.status = ESessionStatus.inQueue;
      new_session.pack = null;
      new_session.steam_id = session.steam_id;
      session_data.push(new SocketSessionData(new_session));
    }
    await this.session.setMultipleSessions(session_data);
    return await this.session.getSessions([
      ...session_data.map((s) => s.session_id),
    ]);
  }
}
