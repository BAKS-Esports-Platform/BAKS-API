import Redis from 'ioredis';
import { RtInviteInterface, TRtInvite } from '../contracts/rt-invite.interface';
import { RtInviteData } from '../dto/rt-invite.dto';

const INVITE_SET_TTL = 2 * 60;

export class RedisInviteStorage implements RtInviteInterface {
  private readonly redis: Redis;
  constructor(redis: Redis) {
    this.redis = redis;
  }

  async set_invite(identity: string, invite: TRtInvite): Promise<void> {
    const value = JSON.stringify(invite);
    this.redis
      .multi()
      .sadd(`rt:invite:${identity}`, value)
      .expire(`rt:invite:${identity}`, INVITE_SET_TTL)
      .exec();
  }

  async get_invites(identity: string): Promise<RtInviteData> {
    const data = await this.redis
      .smembers(`rt:invite:${identity}`)
      .then((results) => {
        return results.map((result) => JSON.parse(result));
      });
    return new RtInviteData(data);
  }

  async remove_invite(identity: string, invite: TRtInvite): Promise<void> {
    const s_invite = JSON.stringify(invite);
    await this.redis.multi().srem(`rt:invite:${identity}`, s_invite).exec();
  }

  async remove_invite_multiple(
    identity: string,
    invites: TRtInvite[],
  ): Promise<void> {
    const commands = [];
    invites.forEach((key: TRtInvite) => {
      const invite = JSON.stringify(key);
      commands.push(['srem', `rt:invite:${identity}`, invite]);
    });
    await this.redis.multi(commands).exec();
  }
}
