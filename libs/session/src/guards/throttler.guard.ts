import { Injectable } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerRequest } from '@nestjs/throttler';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { ErrorTypeEnum } from '../dto/error/error.type';

@Injectable()
export class WsThrottlerGuard extends ThrottlerGuard {
  async handleRequest(requestProps: ThrottlerRequest): Promise<boolean> {
    const { context, ttl, limit, blockDuration, throttler } = requestProps;
    const client = context.switchToWs().getClient() as Socket;
    const ip = client.request.socket.remoteAddress;
    const key = this.generateKey(context, ip, 'ws');

    const { totalHits } = await this.storageService.increment(
      key,
      ttl,
      limit,
      blockDuration,
      throttler.name,
    );
    if (totalHits > limit) {
      throw new WsException({
        type: ErrorTypeEnum.throttle,
        message: 'Too many requests.',
      });
    }

    return true;
  }
}
