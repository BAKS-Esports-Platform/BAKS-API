import { Injectable } from '@nestjs/common';
import { WsSessionService } from '@ws/session';
import { TournamentSessionService } from './t_session.service';
import { PackService } from '../../queue/services/pack.service';
import { GameReadyService } from '../games/ready.game';
import { RpcException } from '@nestjs/microservices';
import { StartTournamentDto } from '../../../game/dto/start_tournament.dto';

@Injectable()
export class StartTournamentGame {
  constructor(
    private readonly session: WsSessionService,
    private readonly tournamentSession: TournamentSessionService,
    private readonly packService: PackService,
    private readonly gameReadyService: GameReadyService,
  ) {}

  async start_tournament_game(payload: StartTournamentDto) {
    const rPack = payload.first_team_players.length * 2;

    const all_session_ids = payload.first_team_players.concat(
      payload.second_team_players,
    );
    let team_sessions = await this.session.getSessions(all_session_ids);

    const missing_sessions = all_session_ids.filter(
      (id) => !team_sessions.find((s) => s.session_id == id),
    );
    if (missing_sessions.length > 0) {
      const created_sessions =
        await this.tournamentSession.createTournamentMemberSession(
          missing_sessions,
        );
      team_sessions = team_sessions.concat(created_sessions);
    }

    if (team_sessions.length !== +rPack) {
      throw new RpcException({
        status: 'INVALID_PACK_LENGTH',
        message: 'Не хватает игроков.',
      });
    }

    const first_team = team_sessions.filter((s) =>
      payload.first_team_players.includes(s.session_id),
    );

    const second_team = team_sessions.filter((s) =>
      payload.second_team_players.includes(s.session_id),
    );

    const pack = await this.packService.createTournamentPack(
      first_team,
      second_team,
      payload,
    );
    this.gameReadyService.readyTournament(pack);
    return { pack: pack.data.identity, status: 'STARTED' };
  }
}
