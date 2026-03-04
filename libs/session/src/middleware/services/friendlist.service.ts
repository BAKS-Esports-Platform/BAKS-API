import { MicroservicesBootstrap } from '@app/common';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { ESessionStatus } from '@ws/session/dto/session.dto';
import { WsSessionService } from '@ws/session/main/session.service';
import { map, lastValueFrom } from 'rxjs';

@Injectable()
export class FriendlistMiddlewareService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.SOCIAL_SERVICE)
    private readonly socialService: ClientProxy,
    private readonly session: WsSessionService,
  ) {}

  public async getFriendlist(session: SocketSessionData) {
    const friendlist_request = this.socialService
      .send('get_all_friendlist', {
        id: session.data.id,
      })
      .pipe(map((res: any) => res));

    return await lastValueFrom(friendlist_request);
  }

  public async prepareFriendData(
    session: SocketSessionData,
    friendlist: any[],
  ): Promise<any[]> {
    const friendsOnline = await this.session.getAllOnlineUser(
      session.frindlistRooms(),
    );
    const onlineMap = this.createOnlineMap(friendsOnline);

    return friendlist.map((friend) => ({
      ...friend,
      ...this.getFriendStatus(friend, onlineMap),
    }));
  }

  private createOnlineMap(
    friendsOnline: any[],
  ): Map<
    number,
    { lobby: boolean; connected: boolean; status: ESessionStatus }
  > {
    return new Map(
      friendsOnline.map((friend) => [
        Number(friend.id),
        {
          lobby: !!friend.lobby,
          connected: !!friend.connected,
          status: friend.status,
        },
      ]),
    );
  }

  private getFriendStatus(
    friend: any,
    onlineMap: Map<
      number,
      { lobby: boolean; connected: boolean; status: ESessionStatus }
    >,
  ) {
    const onlineData = onlineMap.get(Number(friend.id)) || {
      lobby: false,
      connected: false,
      status: ESessionStatus.free,
    };
    return {
      lobby: onlineData.lobby,
      connected: onlineData.connected,
      status: onlineData.status,
    };
  }
}
