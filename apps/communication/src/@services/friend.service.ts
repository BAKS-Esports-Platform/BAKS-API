import { Injectable } from '@nestjs/common';
import { WsSessionService } from '@ws/session';
import { SocketSessionData } from '@ws/session/dto/session.data';

@Injectable()
export class FriendsService {
  constructor(private readonly sessionStore: WsSessionService) {}

  public async crossAddFriendsToSession(fuid: number, suid: number) {
    return {
      f_user: {
        id: fuid,
        data: await this.addFriend(fuid, suid),
      },
      s_user: {
        id: suid,
        data: await this.addFriend(suid, fuid),
      },
    };
  }

  public async crossRemoveFriendsToSession(fuid: number, suid: number) {
    return {
      f_user: {
        id: fuid,
        data: await this.removeFriend(fuid, suid),
      },
      s_user: {
        id: suid,
        data: await this.removeFriend(suid, fuid),
      },
    };
  }

  private async addFriend(
    firstUser: number,
    secondUser: number,
  ): Promise<SocketSessionData> {
    const session = await this.sessionStore.getSession(firstUser.toString());
    if (session.data) {
      session.addToFriendList(secondUser);
      await this.sessionStore.setSession(firstUser.toString(), session.data);
      return session;
    }
    return null;
  }

  private async removeFriend(
    firstUser: number,
    secondUser: number,
  ): Promise<SocketSessionData> {
    const session = await this.sessionStore.getSession(firstUser.toString());
    if (session.data) {
      session.deleteFromFriendList(secondUser);
      await this.sessionStore.setSession(firstUser.toString(), session.data);
      return session;
    }
    return null;
  }
}
