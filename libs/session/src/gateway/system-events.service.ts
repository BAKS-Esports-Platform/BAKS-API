import { Inject, Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { SocketSessionData } from '../dto/session.data';
import { SocketWithSessionData } from '../contracts';
import { MicroservicesBootstrap } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, lastValueFrom, map, of } from 'rxjs';

@Injectable()
export class SystemEventsService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.SOCIAL_SERVICE)
    private readonly socialService: ClientProxy,
  ) {}

  public sessionEvent(
    client: SocketWithSessionData,
    session: SocketSessionData,
  ) {
    client.emit('session', session.dataForSession());
  }

  public connectedEvent(server: Server, session: SocketSessionData) {
    server
      .of('')
      .to(session.frindlistRooms())
      .emit('user_connected', session.saftyData());
  }

  public disconnectedEvent(server: Server, session: SocketSessionData) {
    server
      .of('')
      .to(session.frindlistRooms())
      .emit('user_disconnected', session.saftyData());
  }

  public friendlistEvent(room: string, server: Server, friendlist: any[]) {
    server.of('').to(room).emit('friends_online', friendlist);
  }

  public async hasRequestsEvent(user_id: string, server: Server) {
    const requests = this.socialService
      .send('has_requests', { id: user_id })
      .pipe(
        map((res) => {
          return res;
        }),
        catchError(() => {
          return of(null);
        }),
      );
    const data = await lastValueFrom(requests);
    server.of('').to(user_id).emit('has_requests', data);
  }
}
