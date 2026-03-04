import { Injectable } from '@nestjs/common';
import { RedisClient } from '../redis/redis.client';
import {
  RtInviteInterface,
  RtInviteServiceInterface,
  TRtInvite,
} from '../contracts/rt-invite.interface';
import { RtInviteData } from '../dto/rt-invite.dto';
import { RedisInviteStorage } from '../storages/redis-invite.storage';
import { InviteDto } from '../dto/invite/accept.dto';

@Injectable()
export class WsInvitesService
  implements RtInviteInterface, RtInviteServiceInterface
{
  private invite_storage: RtInviteInterface;

  constructor(private readonly redis: RedisClient) {
    this.resolver();
  }

  async get_invite(user_id: string, data: InviteDto): Promise<TRtInvite> {
    const invites: RtInviteData = await this.get_invites(user_id);
    return invites.get_invite(data.identity, data.user);
  }

  async set_invite(identity: string, invite: TRtInvite): Promise<void> {
    this.invite_storage.set_invite(identity, invite);
  }

  async get_invites(identity: string): Promise<RtInviteData> {
    return this.invite_storage.get_invites(identity);
  }

  async remove_invite(identity: string, invite: TRtInvite): Promise<void> {
    this.invite_storage.remove_invite(identity, invite);
  }

  async remove_invite_multiple(
    identity: string,
    invite: TRtInvite[],
  ): Promise<void> {
    this.invite_storage.remove_invite_multiple(identity, invite);
  }
  private resolver() {
    this.invite_storage = new RedisInviteStorage(this.redis.redisClient);
  }
}
