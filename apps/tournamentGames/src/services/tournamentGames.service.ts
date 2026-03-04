import { Injectable, Logger } from '@nestjs/common';
import { TournamentGamesMapper } from '../mappers/TournamentGames.mapper';
import { TournamentGamesRepository } from '../repositories/tournamentGames.repository';
import { UsersService } from './users.service';
import { TeamsService } from './teams.service';

@Injectable()
export class TournamentGamesService {
  private readonly logger = new Logger(TournamentGamesService.name);

  constructor(
    private readonly tournamentGamesRepo: TournamentGamesRepository,
    private readonly usersService: UsersService,
    private readonly teamsService: TeamsService,
  ) {}

  async findTournamentMatches(tournament_id: number) {
    type MatchesReducedType = { playersIds: number[]; teamsSlugs: string[] };

    const matches =
      await this.tournamentGamesRepo.findByTournamentId(tournament_id);

    const mappedMatches: MatchesReducedType = matches.reduce(
      (ac: MatchesReducedType, el) => {
        const firstTeam = el.first_team;

        ac.playersIds.push(...el.first_team_players.map((p) => p.id));
        ac.teamsSlugs.push(firstTeam.slug || firstTeam.name);
        if (el.second_team) {
          const secondTeam = el.second_team;
          ac.playersIds.push(...el.second_team_players.map((p) => p.id));
          ac.teamsSlugs.push(secondTeam.slug || secondTeam.name);
        }

        return ac;
      },
      { playersIds: [], teamsSlugs: [] },
    );

    const uniqueUsers = new Set(mappedMatches.playersIds);
    const uniqueTeams = new Set(mappedMatches.teamsSlugs);

    const resData = await Promise.allSettled([
      this.usersService.getUsersInfo([...uniqueUsers]),
      this.teamsService.getTeamsInfo([...uniqueTeams]),
    ]);

    const getDataFromPromieSettled = <T>(
      data: PromiseSettledResult<T>,
    ): T | null => {
      if (data.status === 'rejected') {
        this.logger.error(data.reason);
        return null;
      }

      return data.value;
    };

    const usersInfo = getDataFromPromieSettled(resData[0]);

    const teamsInfo = getDataFromPromieSettled(resData[1]);

    return TournamentGamesMapper.mapMatchesToShow(
      matches,
      usersInfo,
      teamsInfo,
    );
  }
}
