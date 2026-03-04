import { BadRequestException, Injectable } from '@nestjs/common';
import { PackHeapRedisService } from '../../../@redis/pack-heap.service';
import { PackRedisService } from '../../../@redis/pack.service';
import { SessionGameService } from '../session.service';
import { ESessionStatus } from '@ws/session/dto/session.dto';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { EGamePackStatus } from '@app/common';
import { GameValidationContext } from './validation/types/game-validation.type';
import { CancelGameHandlerService } from './handler/cancel-game.handler';

@Injectable()
export class CancelGameService {
  constructor(
    private readonly sessionService: SessionGameService,
    private readonly packService: PackRedisService,
    private readonly packHeapService: PackHeapRedisService,
    private readonly cancelGameHandlerService: CancelGameHandlerService,
  ) {}

  public async cancelStartByContext(context: GameValidationContext) {
    const packId = context.session.data.pack;
    const sessionIds = context.result.sessions.map((session) =>
      String(session.data.id),
    );
    const pack = await this.packService.getPack(packId);

    if (pack) {
      pack.delete_members(sessionIds);
      await this.packService.updatePack(pack.data);
      this.packHeapService.addPackToHeap(
        pack.pack_identity,
        pack.members_count,
      );
    }

    await this.sessionService.updateSessionPackValue(
      context.result.sessions,
      null,
    );
    this.sessionService.update_session_status(
      context.result.sessions.map((session) => session.data),
      ESessionStatus.free,
    );
  }

  public async cancelStartBySessions(sessions: SocketSessionData[]) {
    const packId = sessions[0].data.pack;
    const sessionIds = sessions.map((session) => String(session.data.id));
    const pack = await this.packService.getPack(packId);

    if (pack) {
      pack.delete_members(sessionIds);
      await this.packService.updatePack(pack.data);
      this.packHeapService.addPackToHeap(
        pack.pack_identity,
        pack.members_count,
      );
    }

    await this.sessionService.updateSessionPackValue(sessions, null);
    this.sessionService.update_session_status(
      sessions.map((session) => session.data),
      ESessionStatus.free,
    );
  }

  public async cancelGameBySessions(session: SocketSessionData[]) {
    const packIdSet = new Set(session.map((session) => session.data.pack));

    if (packIdSet.size > 1) {
      throw new BadRequestException('Invalid session pull. Different packIds');
    }

    const packId = packIdSet.values().next().value;
    const pack = await this.packService.getPack(packId);

    if (pack) {
      pack.data.status = EGamePackStatus.canceled;
      await this.packService.updatePack(pack.data);
    }
    await this.sessionService.update_session_pack_tournament(session, null);
    this.sessionService.update_session_status(
      session.map((s) => s.data),
      ESessionStatus.free,
    );
  }

  public async cancelGameByPack(packId: string) {
    return await this.cancelGameHandlerService.cancelGameByPack(packId);

    //return await this.sessionService.cancelGameRedisUpdateData(pack);
  }
}
