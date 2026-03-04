import {
  EGamePackStatus,
  HistoryRpc,
  MicroservicesBootstrap,
} from '@app/common';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ESessionStatus } from '@ws/session/dto/session.dto';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { CompetitiveStatService } from '../../@redis/competitive_stat.service';
import { PackRedisService } from '../../@redis/pack.service';
import { ServerRedisService } from '../../@redis/server.service';
import { RATING_CALCULATION } from '../../@rpc/constants/rpc.constants';
import { GamePackDto } from '../../dto/pack/pack.dto';
import { NotifyRating } from '../../types/server.types';
import { NotificationGameService } from '../notification.service';

@Injectable()
export class FinishServerService {
  private readonly logger = new Logger(FinishServerService.name);
  constructor(
    private readonly packRedis: PackRedisService,
    private readonly serverRedis: ServerRedisService,
    private readonly notification: NotificationGameService,
    private readonly competitiveData: CompetitiveStatService,
    @Inject(MicroservicesBootstrap.Names.RATING_SERVICE)
    private readonly rating: ClientProxy,
    @Inject(MicroservicesBootstrap.Names.HISTORY_SERVICE)
    private readonly history: ClientProxy,
  ) {}

  public async server_finished(pack_id: string) {
    const pack = await this.packRedis.getPack(pack_id);
    if (!pack) {
      return;
    }
    const finished_pack = await this.finished_data(pack);
    
    pack.data.status = EGamePackStatus.finish;
    await this.packRedis.update_pack(pack.data);

    const history_request = this.history.send(
      HistoryRpc.SAVE_HISTORY,
      finished_pack.history(),
    );

    const history = await firstValueFrom(history_request).catch((e) => {
      this.logger.error(e.message);
    });
    
    this.calculate_rating(history, pack);
    finished_pack.data.match_id = history;

    this.notification.server_finished(
      finished_pack.member_session_ids,
      finished_pack,
    );
    this.notification.send_game_notification(pack, ESessionStatus.free);
  }

  public async finished_data(pack: GamePackDto) {
    const server = await this.serverRedis.getServer(pack.data.server);
    if (!server) {
      return pack;
    }
    const score = await this.competitiveData.getServerStat(server.data.id);
    score.combine_data(pack);
    server.combine_data(pack);
    return pack;
  }

  public async result_ready(payload: NotifyRating) {
    const sessions = payload.result.map((s) => s.id);
    this.notification.result_finished(sessions, payload);
  }

  private async calculate_rating(
    uuid: string,
    pack: GamePackDto,
  ): Promise<void> {
    if (!pack.winner_ids || !pack.losers_ids) {
      console.error('Incorrect calculate_rating data');
      return;
    }
    const payload = {
      uuid: uuid,
      winners: pack.winner_ids,
      losers: pack.losers_ids,
    };
    this.rating.emit(RATING_CALCULATION, payload);
  }
}
