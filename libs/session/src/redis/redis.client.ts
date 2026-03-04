import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisClient {
  public redisClient: Redis;
  constructor(private readonly configService: ConfigService) {
    this.redisClient = new Redis(this.configService.get('REDIS_URL'));
  }
}
