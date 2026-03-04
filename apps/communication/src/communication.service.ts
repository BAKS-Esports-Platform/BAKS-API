import { Injectable } from '@nestjs/common';
import { AddFriendDto } from './ws_dto/add_friend.dto';
import { OnGateway } from '@ws/session/gateway/on.gateway';
import { FriendsService } from './@services/friend.service';
import { BlacklistService } from './@services/blacklist.service';
import { PublicService } from './public/public.service';
import { TWarmupDto } from './public/dto/warmup.dto';

@Injectable()
export class CommunicationService {
  constructor(
    private readonly gateway: OnGateway,
    private readonly friendService: FriendsService,
    private readonly blacklistService: BlacklistService,
    private readonly publicService: PublicService,
  ) {}

  async addNewFriend(payload: AddFriendDto) {
    const cross = await this.friendService.crossAddFriendsToSession(
      payload.user_id,
      payload.added?.data.id,
    );

    if (cross.s_user.data) {
      payload.added.data = cross.s_user.data.saftyData() as any;
    } else {
      payload.added.data.lobby = '';
      payload.added.data.connected = false;
      delete payload.added.data.steam_id;
      delete payload.added.data.header;
    }

    this.gateway.server
      .of('')
      .to(payload.user_id.toString())
      .emit('new_friend', {
        ...payload.added.data,
        lobby: !cross.s_user?.data ? false : !!cross.s_user.data.data.lobby,
        connected: cross?.s_user.data
          ? cross.s_user?.data.data.connected
          : false,
      });

    if (cross.s_user.data) {
      this.gateway.server
        .of('')
        .to(cross.s_user.data.data.id.toString())
        .emit('new_friend', {
          ...cross.f_user.data.saftyData(),
          lobby: !cross.f_user.data ? false : !!cross.f_user.data.data.lobby,
          connected: cross.f_user.data
            ? cross.f_user.data.data.connected
            : false,
        });
    }
  }

  public async ban_user(user_id: number, person_id: number) {
    this.blacklistService.ban_user(user_id, person_id);
    this.gateway.server
      .of('')
      .to(user_id.toString())
      .emit('new_ban', { user: person_id });
    this.gateway.server
      .of('')
      .to(person_id.toString())
      .emit('new_ban', { user: user_id });
  }

  public async unban_user(user_id: number, person_id: number) {
    this.blacklistService.unban_user(user_id, person_id);
  }

  public async update_warmup(paylaod: TWarmupDto) {
    this.publicService.update_warmup(paylaod);
  }
}
