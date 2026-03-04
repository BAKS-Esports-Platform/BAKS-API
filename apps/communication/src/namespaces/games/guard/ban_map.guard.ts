import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { PackRedisService } from '../@redis/pack.service';
import { WsSessionService } from '@ws/session';
import { WsException } from '@nestjs/websockets';
import { validate } from 'class-validator';
import { BanMapDto } from '../dto/ban_map.dto';

@Injectable()
export class BanMapGuard implements CanActivate {
  constructor(
    private readonly packRedis: PackRedisService,
    private readonly sessionService: WsSessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToWs();
    const client = request.getClient();
    const data = request.getData();

    const ob = Object.assign(new BanMapDto(), data);
    const valid = await validate(ob);
    if (valid.length !== 0) {
      throw new WsException({ message: 'Invalid data.' });
    }

    const session = await this.sessionService.getSession(
      String(client.user_id),
    );
    if (!session) {
      throw new WsException({ message: 'Session not found.' });
    }

    const pack = await this.packRedis.getPack(session.data.pack);
    if (!pack) {
      throw new WsException({ message: 'Pack not found.' });
    }
    if (pack.freeMapCount === 1) {
      throw new WsException({
        message: 'Нельзя заблокировать последнюю карту.',
      });
    }
    data.pack = pack.data;
    return pack.canBan(String(client.user_id));
  }
}
