import { Inject, Injectable } from '@nestjs/common';
import { PackRedisService } from '../../@redis/pack.service';
import { BanMapWithSessionAndPack } from '../../dto/ban_map.dto';
import { WsException } from '@nestjs/websockets';
import { GamePackDto } from '../../dto/pack/pack.dto';
import { NotificationGameService } from '../notification.service';
import { MicroservicesBootstrap, RpcHandlers } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { StartServerService } from './start_server.service';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class BanService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.GAME_SERVICE)
    private readonly gameService: ClientProxy,
    private readonly packRedis: PackRedisService,
    private readonly notification: NotificationGameService,
    private readonly startServer: StartServerService,
  ) {}

  public async ban_map(data: BanMapWithSessionAndPack) {
    const pack = new GamePackDto(data.pack);
    const map = data.map;

    const ban = pack.ban_map(map);
    if (!ban) {
      throw new WsException({ message: 'Не удалось забанить.' });
    }

    const updateStage = this.gameService.send(RpcHandlers.Games.UPDATE_STAGE, {
      ...pack.data.stage,
      pack_id: pack.pack_identity,
      freeMapCount: pack.freeMapCount,
    });
    await firstValueFrom(updateStage);

    pack.next_stage();

    this.notification.ban_map_notification(pack.member_session_ids, {
      map: map,
      stage: pack.data.stage,
    });

    if (pack.freeMapCount === 1) {
      return await this.startServer.start_server(pack);
    }
    await this.packRedis.setPack(pack.data);
  }
}
