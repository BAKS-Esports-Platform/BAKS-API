import { CommunicationRpc, MicroservicesBootstrap } from '@app/common';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { firstValueFrom } from 'rxjs';
import { QUEUE_DELAY } from '../../queue/@constants/queue.constants';
import { ConfigService } from '@nestjs/config';
import { EWaitType } from '../../queue/jobs/wait/wait.type';
import { GamePackDto } from '../../../game/dto/pack/pack.dto';

@Injectable()
export class GameReadyService {
  constructor(
    @InjectQueue('waitAccept') private readonly waitQueue: Queue,
    @Inject(MicroservicesBootstrap.Names.COMMUNICATION_SERVICE)
    private readonly communication: ClientProxy,
    private readonly configService: ConfigService,
  ) {}

  public async ready(pack: GamePackDto) {
    const payload = {
      sessions: pack.member_session_ids,
    };
    const accept = this.communication.send(
      CommunicationRpc.Games.SEND_ACCEPT,
      payload,
    );
    const res = await firstValueFrom(accept);
    if (res.status) {
      this.waitQueue.add(
        { identity: pack.pack_identity, type: EWaitType.competitive },
        {
          delay: QUEUE_DELAY,
          removeOnComplete: true,
          jobId: pack.pack_identity,
        },
      );
    }
  }

  public async readyTournament(pack: GamePackDto) {
    const payload = {
      sessions: pack.member_session_ids,
    };
    const accept = this.communication.send(
      CommunicationRpc.Games.SEND_ACCEPT,
      payload,
    );
    const res = await firstValueFrom(accept);
    if (res.status) {
      this.waitQueue.add(
        { identity: pack.pack_identity, type: EWaitType.tournament },
        {
          delay: +this.configService.get('TOURNAMENT_ACCEPT_DELAY'),
          removeOnComplete: true,
          jobId: pack.pack_identity,
        },
      );
    }
  }
}
