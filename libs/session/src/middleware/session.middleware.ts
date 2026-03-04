import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { SocketWithSessionData } from '../contracts';
import { FriendlistMiddlewareService } from './services/friendlist.service';
import { RestoreMiddlewareService } from './services/restore.service';
import { SessionMiddlewareService } from './services/session.service';
import { SocketSessionData } from '../dto/session.data';

@Injectable()
export class SocketMiddleware {
  constructor(
    private readonly friendlistService: FriendlistMiddlewareService,
    private readonly restoreService: RestoreMiddlewareService,
    private readonly sessionService: SessionMiddlewareService,
  ) {}

  setConnectionMiddleware(server: Server) {
    server.use(async (client: SocketWithSessionData, next) => {
      const session_id =
        client.handshake.headers?.session_id ||
        client.handshake.auth?.session_id;
      const rid = client.handshake.headers?.rid || client.handshake.auth?.rid;

      if (session_id && rid) {
        const restore = await this.restoreService.restore(session_id, rid);

        if (restore) {
          this.set_client_info(client, restore.session);
          return next();
        }
      }

      if (client.nsp.name !== '/') {
        return next(new Error('Invalid Credentionals'));
      }

      const auth = await this.sessionService.auth(client);
      if (!auth) {
        return next(new Error('401 Unauthorized'));
      }
      if (client.nsp.name === '/') {
        client.friend_list = await this.friendlistService.prepareFriendData(
          auth.session,
          auth.auth.friendlist_data,
        );
      }
      this.set_client_info(client, auth.session);
      return next();
    });
  }

  private set_client_info(
    client: SocketWithSessionData,
    session: SocketSessionData,
  ) {
    client.session_id = session.session_id;
    client.user_id = session.data.id;
    client.nickname = session.data.nickname;
    client.join(client.user_id.toString());
  }
}
