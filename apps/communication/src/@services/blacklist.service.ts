import { Injectable } from '@nestjs/common';
import { WsSessionService } from '@ws/session';
import { FriendsService } from './friend.service';

@Injectable()
export class BlacklistService {
  constructor(
    private readonly sessionStore: WsSessionService,
    private readonly friendService: FriendsService,
  ) {}

  public async ban_user(user_id: number, person_id: number) {
    const user_session = await this.sessionStore.getSession(
      user_id?.toString(),
    );
    if (user_session.data) {
      user_session.addToBlackList(person_id);
      await this.sessionStore.setSession(
        user_session.session_id,
        user_session.data,
      );
    }
    const person = await this.sessionStore.getSession(person_id?.toString());
    if (person.data) {
      person.addToBlocked(user_id);
      await this.sessionStore.setSession(person.session_id, person.data);
    }
    if (user_session.data && person.data) {
      await this.friendService.crossRemoveFriendsToSession(user_id, person_id);
    }
  }

  public async unban_user(user_id: number, person_id: number) {
    const user_session = await this.sessionStore.getSession(
      user_id?.toString(),
    );
    if (user_session.data) {
      user_session.deleteFromBlackList(person_id);
      await this.sessionStore.setSession(
        user_session.session_id,
        user_session.data,
      );
    }
    const person = await this.sessionStore.getSession(person_id?.toString());
    if (person.data) {
      person.deleteFromBlocked(user_id);
      await this.sessionStore.setSession(person.session_id, person.data);
    }
  }
}
