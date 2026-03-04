import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { PackRedisService } from '../../../@redis/pack.service';
import { WsSessionService } from '@ws/session';
import { PackCounterRedisService } from '../../../@redis/pack-counter.service';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { PackHeapRedisService } from '../../../@redis/pack-heap.service';
import { MapPullEnum } from '@ws/session/contracts/lobby.interface';
import {
  type TGamePack,
  EGamePackStatus,
  type THeapData,
  type TMember,
  TGamePackCreateDto,
} from '@app/common';
import { getTournamentPackId } from '../../../@redis/constants/redis.constants';
import { StartTournamentDto } from '../../../game/dto/start_tournament.dto';
import { GamePackDto } from '../../../game/dto/pack/pack.dto';

@Injectable()
export class PackService {
  constructor(
    private readonly packRedisService: PackRedisService,
    private readonly session: WsSessionService,
    private readonly counter: PackCounterRedisService,
    private readonly heap: PackHeapRedisService,
  ) {}

  private readonly logger = new Logger(PackService.name);

  public async createPackWithSessions(
    sessions: SocketSessionData[],
    name: string,
  ): Promise<GamePackDto> {
    const packIdentity = await this.counter.getPackId();
    const { pack } = new TGamePackCreateDto(packIdentity, name, sessions);
    try {
      const data = await this.packRedisService.setPack(pack);
      if (data) {
        await this.counter.incrPackId();
        const _sessions = sessions.map((session) => {
          session.data.pack = data.pack_identity;
          return session;
        });
        await this.session.setMultipleSessions(_sessions);
      }
      return data;
    } catch (e) {
      this.logger.error(e.message);
      return null;
    }
  }

  public async addToPack(
    heap: THeapData[],
    sessions: SocketSessionData[],
  ): Promise<GamePackDto> {
    const member_pack: TMember[] = sessions.map((session) => {
      return {
        session: session.session_id ?? String(session.data.id),
        steam_id: session.steam_id ?? session.data.steam_id,
        accept: false,
      };
    });

    for (const pack_heap of heap) {
      const pack = await this.packRedisService.getPack(pack_heap.name);
      if (pack) {
        const status = pack.add_member(member_pack);
        if (status) {
          return pack;
        }
      }
      this.heap.delete_pack_from_heap(pack_heap.name);
    }
    return null;
  }

  public async createTournamentPack(
    first_team: SocketSessionData[],
    second_team: SocketSessionData[],
    payload: StartTournamentDto,
  ): Promise<GamePackDto> {
    const maps = Object.values(MapPullEnum);
    const pack: TGamePack = {
      match_id: payload.match_id,
      tournament_id: payload.tournament_id,
      maps: maps.map((map) => {
        return {
          map: map,
          status: false,
          team: null,
        };
      }),
      identity: getTournamentPackId(payload.tournament_id, payload.match_id),
      status: EGamePackStatus.agreement,
      start_debate: null,
      stage: null,
      server: null,
      first_team: {
        name: payload.first_team_name,
        leader: first_team[0].session_id,
        members: first_team.map((s) => {
          return {
            session: s.session_id,
            steam_id: s.steam_id,
            accept: false,
          };
        }),
      },
      second_team: {
        name: payload.second_team_name,
        leader: second_team[0].session_id,
        members: second_team.map((s) => {
          return {
            session: s.session_id,
            steam_id: s.steam_id,
            accept: false,
          };
        }),
      },
    };
    try {
      const data = await this.packRedisService.setPack(pack);
      if (data) {
        for (const sess of first_team.concat(second_team)) {
          sess.data.pack = data.pack_identity;
          this.session.setSession(sess.session_id, sess.data);
        }
      }
      return data;
    } catch (e) {
      this.logger.error(e.message);
      throw new BadRequestException('Cant Create Pack', e.message);
    }
  }
}
