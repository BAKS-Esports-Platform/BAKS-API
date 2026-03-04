import { Injectable, Inject } from '@nestjs/common';
import { catchError, lastValueFrom, map, of } from 'rxjs';
import { MicroservicesBootstrap } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { SocketSessionDto } from '../dto/session.dto';
import { WsSessionService } from '../main/session.service';
import { SocketWithSessionData } from '../contracts';
import { SocketSessionData } from '../dto/session.data';
import * as cookie_lib from 'cookie';
import { ErrorTypeEnum } from '../dto/error/error.type';

@Injectable()
export class AuthGatewayService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.AUTH_SERVICE)
    private readonly authClient: ClientProxy,
    public readonly session: WsSessionService,
  ) {}

  public async authSocket(
    client: SocketWithSessionData,
  ): Promise<SocketSessionDto | null> {
    const cookie = cookie_lib.parse(client.handshake.headers.cookie ?? '');
    const jwt =
      client.handshake.headers?.authentication ||
      cookie?.Authentication ||
      client.handshake.auth?.Authentication;
    if (!jwt) {
      client.emit('error', {
        type: ErrorTypeEnum.unauthorized,
        message: 'Token Not Found.',
      });
      return null;
    }

    const auth = this.authClient
      .send('authenticate', {
        Authentication: jwt,
        socket_auth: true,
      })
      .pipe(
        map(
          (
            res: SocketSessionDto & {
              rating: { elo: number; integrity: number };
            },
          ) => {
            const data = {
              ...res,
              elo: String(res.rating.elo),
              integrity: String(res.rating.integrity),
            };
            delete data.rating;
            return data;
          },
        ),
        catchError((err) => {
          return of(null);
        }),
      );
    return await lastValueFrom(auth);
  }

  public async craeteSession(
    data: SocketSessionDto,
  ): Promise<SocketSessionData> {
    await this.session.setSession(data.id.toString(), data);
    return new SocketSessionData(data);
  }
}
