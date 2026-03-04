import { Controller, UseGuards } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  BlacklistCheckType,
  BlacklistGuard,
} from './blacklist/guards/blacklist.guard';
import { FriendlistGuard } from './friendlist/guards/frendlist.guard';
import { FriendlistService } from './friendlist/friendlist.service';
import { UserEntity } from '@app/common';
import { BlacklistService } from './blacklist/blacklist.service';

@Controller()
export class SocialController {
  constructor(
    private readonly friendlistService: FriendlistService,
    private readonly blacklistService: BlacklistService,
  ) {}

  @UseGuards(BlacklistGuard(BlacklistCheckType.cross))
  @MessagePattern('check_blacklist')
  async check_blacklist() {
    return true;
  }

  @UseGuards(FriendlistGuard)
  @MessagePattern('check_friendlist')
  async check_friendlist() {
    return true;
  }

  @MessagePattern('get_social_data')
  async social_data(@Payload() data: UserEntity) {
    const frendlist = await this.friendlistService.getFriendMs(data);
    const blacklist_ids = await this.blacklistService.getBlacklistIds(data);
    const blocked_from_ids = await this.blacklistService.getBlockedFrom(data);
    return {
      ...data,
      blacklist: blacklist_ids,
      friendlist: frendlist.ids,
      friendlist_data: frendlist.friends,
      blocked: blocked_from_ids,
    };
  }

  @MessagePattern('get_all_friendlist')
  async get_friend_list(@Payload() data: UserEntity) {
    const friendlist = await this.friendlistService.getFriendMs(data);
    return friendlist.friends;
  }
}
