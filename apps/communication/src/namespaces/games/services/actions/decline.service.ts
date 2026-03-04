import { Injectable } from '@nestjs/common';
import { SocketWithSessionData } from '@ws/session';
import { PackRedisService } from '../../@redis/pack.service';
import { NotificationGameService } from '../notification.service';

@Injectable()
export class DeclineService {
  constructor(
    private readonly packRedis: PackRedisService,
    private readonly nitification: NotificationGameService,
  ) {}

  decline(session: SocketWithSessionData) {
    console.log(session.user_id);
  }
}
