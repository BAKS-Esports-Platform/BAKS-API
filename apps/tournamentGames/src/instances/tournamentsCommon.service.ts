import { Injectable, Logger } from '@nestjs/common';
import { TournamentGamesEntity } from '../entities/tournamentGames.entity';
import { GameRunService } from '../services/gameRun.service';
import { StartTournamentGameDto } from '../dto/tournamenData.dto';
import { CommandsType, TeamPlayer, TournamentGameTeamType } from '../types';
import { TournamentGamesRepository } from '../repositories/tournamentGames.repository';

@Injectable()
export class TournamentsCommonService {
  private logger = new Logger(this.constructor.name);

  constructor(
    private readonly repo: TournamentGamesRepository,
    private readonly gameService: GameRunService,
  ) {}

  async runTournamentGame(
    commands: CommandsType,
    tournament_id: number,
    match_id: string,
  ) {
    const runData: StartTournamentGameDto = {
      match_id,
      tournament_id,
      first_team_name: commands.first_team.name,
      second_team_name: commands.second_team.name,
      first_team_players: commands.first_team.members.map((el) => el.id + ''),
      second_team_players: commands.second_team.members.map((el) => el.id + ''),
    };

    this.logger.verbose(`Request for run match with id: ${match_id} sended!`);

    return this.gameService.run(runData);
  }

  getWinTeam(data: TournamentGamesEntity): {
    team: TournamentGameTeamType;
    players: TeamPlayer[];
  } {
    const { first_team, second_team, first_team_players, second_team_players } =
      data;

    const firstTeamWin = first_team.score > second_team.score;

    return {
      team: firstTeamWin ? first_team : second_team,
      players: firstTeamWin ? first_team_players : second_team_players,
    };
  }

  async getMatchSlug(tournament_id: number) {
    const matchesCount = await this.repo.repository.count({
      where: { tournament_id },
    });

    return `Match-${matchesCount + 1}`;
  }
}
