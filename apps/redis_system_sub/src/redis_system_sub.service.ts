import { Injectable } from '@nestjs/common';

@Injectable()
export class RedisSystemSubService {
  getHello(): string {
    return 'Hello World!';
  }
}
