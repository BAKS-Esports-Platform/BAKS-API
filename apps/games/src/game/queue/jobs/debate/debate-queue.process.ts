import { Process, Processor } from '@nestjs/bull';
import { Inject } from '@nestjs/common';
import { Job } from 'bull';
import { GameContainersEnum } from '@ws/session';
import {
  CommunicationRpc,
  EGamePackStatus,
  MicroservicesBootstrap,
} from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { PackRedisService } from '../../../../@redis/pack.service';
import { QueueJobBeginData } from '../../contracts/queue.contracts';
import { DebateGameService } from '../../../services/games/debate.game';
import { StartGameServerService } from '../../../services/games/start-server.game';
import { QUEUE_DELAY } from '../../@constants/queue.constants';

@Processor(GameContainersEnum.begin)
export class DebateQueueProcessor {
  constructor(
    @Inject(MicroservicesBootstrap.Names.COMMUNICATION_SERVICE)
    private readonly gameCommunication: ClientProxy,
    private readonly packRedisService: PackRedisService,
    private readonly debateService: DebateGameService,
    private readonly server: StartGameServerService,
  ) {}

  @Process()
  async handleSearchPack(job: Job<QueueJobBeginData>) {
    const pack = await this.packRedisService.getPack(job.data.pack);
    if (!pack) {
      return; // Отменить игру
    }

    if (pack.checkBan()) {
      return;
    }
    const map = pack.processBanRandomMap();
    if (!map) {
      return; // отменить игру
    }

    await this.packRedisService.updatePack(pack.data);
    const payload = {
      sessions: pack.member_session_ids,
      stage: { map: map, stage: pack.data.stage },
    };
    this.gameCommunication.emit(CommunicationRpc.Games.BAN_MAP, payload);
    job.data.stage += 1;

    if (pack.map_free_length === 1) {
      pack.data.status = EGamePackStatus.ready;
      pack.initServerStage(); //сделать цепочку вызовов при запуске дебатов.
      await this.packRedisService.updatePack(pack.data);
      this.server.startServer(pack);
      this.gameCommunication.emit(CommunicationRpc.Games.SERVER_STARTS, {
        sessions: pack.member_session_ids,
        stage: pack.data.stage,
      });
      return;
    }

    await this.debateService.startJobFromJob(job.data, QUEUE_DELAY);
  }
}
