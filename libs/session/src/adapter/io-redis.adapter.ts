import { IoAdapter } from '@nestjs/platform-socket.io';
import { ServerOptions } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';
import { INestApplicationContext } from '@nestjs/common';
import { RedisClient } from '../redis/redis.client';
import { v4 as uuidv4 } from 'uuid';

export class RedisIoAdapter extends IoAdapter {
  private adapterConstructor: ReturnType<typeof createAdapter>;
  private readonly redisClient: Redis;
  constructor(app: INestApplicationContext) {
    super(app);
    const redis = app.get(RedisClient);
    this.redisClient = redis.redisClient;
  }

  async connectToRedis(): Promise<void> {
    const pubClient = this.redisClient;
    const subClient = this.redisClient.duplicate();
    this.adapterConstructor = createAdapter(pubClient, subClient, {
      key: uuidv4(),
    });
  }

  createIOServer(port: number, options?: ServerOptions): any {
    const server = super.createIOServer(port, {
      ...options,
      cors: {
        origin: ['http://localhost:3000', 'https://dev.baks.gg'],
        credentials: true,
      },
    });
    server.adapter(this.adapterConstructor);
    return server;
  }
}
