import { Repository } from 'typeorm';
import { TournamentDataDto } from '../dto/tournamenData.dto';
import { TournamentGamesEntity } from '../entities/tournamentGames.entity';
import { TournamentAbstract } from './abstract/tournament.abstract';
import { TournamentGamesMapper } from '../mappers/TournamentGames.mapper';
import { getInitRound, getNextRound } from '../utils/getRound.util';
import {
  TeamPlayer,
  TournamentGameCreateType,
  TournamentGameTeamType,
} from '../types';
import { splitArray } from '../utils/arraySplit.util';
import { TournamentTypesEnum } from '../enums/tournamentTypes.enum';
import * as moment from 'moment';
import { MatchStatusEnum } from '../enums/matchStatus.enum';
import { TournamentStatusEnum } from '../enums/tournamentStatus.enum';
import { TournamentService } from '../services/tournament.service';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { TournamentsCommonService } from './tournamentsCommon.service';

export class SingleElimination extends TournamentAbstract {
  private logger = new Logger(this.constructor.name);

  readonly tournamentType: TournamentTypesEnum =
    TournamentTypesEnum.SINGLE_ELIMINATION;

  constructor(
    private readonly repo: Repository<TournamentGamesEntity>,
    private readonly config: ConfigService,
    private readonly tournamentService: TournamentService,
    private readonly tournamentsCommon: TournamentsCommonService,
  ) {
    super();
  }

  private get teamPlayersCount() {
    const playersCount = +this.config.get('TOURNAMENT_TEAM_PLAYERS');
    return playersCount || 5;
  }

  createInitialGrid(
    data: TournamentDataDto,
  ): Promise<TournamentGamesEntity[] | null> {
    const { id: tournament_id, participant, settings } = data;

    const teamPlayers = settings.duty.players_team;

    //TODO
    const teamsDataMap = new Map<string, { id: number; slug: string }>(
      participant.map((el) => [
        el.team,
        { id: el.team_id || null, slug: el.team_slug || null },
      ]),
    );

    this.logger.verbose(
      `Distribution of users by teams for tournament by  id: ${tournament_id}`,
    );

    const { teamsMap } = TournamentGamesMapper.mapParticipansToMapAndSet(
      participant,
      this.teamPlayersCount,
    );

    const round_of = getInitRound(teamsMap.size);

    const nextRoundMatchesData: TournamentGameCreateType[] = [];

    let slugNum = 1;
    const matchesCreateData: TournamentGameCreateType[] = splitArray(
      [...teamsMap],
      2,
    ).map((el, i) => {
      const first = el?.[0];
      const second = el?.[1];

      const getMatchSlug = (el: number) => `Match-${el}`;

      const firstTeamInfo = teamsDataMap.get(first[0]);

      const upcomingMatch: TournamentGameCreateType = {
        tournament_id,
        round_of,
        tournament_type: this.tournamentType,
        first_team: {
          name: first[0],
          score: 0,
          slug: firstTeamInfo?.slug || null,
        },
        first_team_players: first[1],
        slug: getMatchSlug(slugNum++),
        createdAt: moment(new Date())
          .add(i + 1, 'seconds')
          .toDate(),
      };

      if (!second) {
        upcomingMatch.status = MatchStatusEnum.finished;
        const newUpcominMatch: TournamentGameCreateType = {
          ...upcomingMatch,
          status: MatchStatusEnum.upcoming,
          slug: getMatchSlug(slugNum++),
          round_of: getNextRound(round_of),
        };

        nextRoundMatchesData.push(newUpcominMatch);

        return upcomingMatch;
      }

      const secondTeamInfo = teamsDataMap.get(second[0]);

      upcomingMatch.second_team = {
        name: second[0],
        score: 0,
        slug: secondTeamInfo?.slug || null,
      };
      upcomingMatch.second_team_players = second[1];
      upcomingMatch.status = MatchStatusEnum.upcoming;

      return upcomingMatch;
    });

    matchesCreateData.push(...nextRoundMatchesData);

    if (!matchesCreateData?.length) {
      this.tournamentService.changeTournamentStatus({
        id: tournament_id,
        status: TournamentStatusEnum.finished,
      });
      return null;
    }

    this.logger.verbose(
      `Initial matches created count: ${matchesCreateData.length} for tournament by id: ${tournament_id}`,
    );

    return this.repo.save(matchesCreateData);
  }
  async runInitialMatches(
    tournament_id: number,
    serversCount = 5,
  ): Promise<void> {
    this.logger.verbose(
      `Run initial matches tournament type: ${TournamentTypesEnum.SINGLE_ELIMINATION}!`,
    );

    const upcomingMatches = await this.repo.find({
      where: {
        tournament_id,
        status: MatchStatusEnum.upcoming,
      },
      order: {
        round_of: 'desc',
        createdAt: 'asc',
      },
      take: serversCount,
    });

    const needServersCount = upcomingMatches.length;

    const usingServersCount = Math.min(needServersCount, serversCount);

    const runningMatches = upcomingMatches.slice(0, usingServersCount);

    this.logger.verbose(
      'Initial run matches count is: ' + runningMatches.length,
    );

    for (const match of runningMatches) {
      if (!match.second_team) continue;
      this.logger.verbose(`Try running match by id ${match.id}!`);

      const commands = TournamentGamesMapper.mapToGameRunCommands(match);
      const gameRunRes = await this.tournamentsCommon.runTournamentGame(
        commands,
        tournament_id,
        match.id,
      );

      this.logger.verbose('Match run result: ' + JSON.stringify(gameRunRes));

      if (!gameRunRes?.pack) {
        this.logger.error('Error in running match');
        this.logger.error(gameRunRes);
        continue;
      }

      continue;
    }
  }
  async getUpcomingMatch(
    endedMatch: TournamentGamesEntity,
  ): Promise<TournamentGamesEntity> {
    const { round_of, tournament_id } = endedMatch;

    //TODO handle finish tournament
    if (round_of === 2) {
      const isStatusChanged =
        await this.tournamentService.changeTournamentStatus({
          id: tournament_id,
          status: TournamentStatusEnum.finished,
        });

      if (!isStatusChanged) {
        this.logger.error('Error in changing tournament status to finished!');
      }

      return null;
    }

    const upcomingMatch = await this.repo.findOne({
      where: {
        status: MatchStatusEnum.upcoming,
        tournament_id,
      },
      order: {
        round_of: 'DESC',
      },
    });

    const winner = this.tournamentsCommon.getWinTeam(endedMatch);

    winner.team.score = 0;

    const nextRound = getNextRound(round_of);

    if (!upcomingMatch) {
      await this.createNextUpcomingMatch(tournament_id, winner, nextRound);
      return null;
    }

    if (upcomingMatch.second_team) {
      await this.createNextUpcomingMatch(tournament_id, winner, nextRound);
      return upcomingMatch;
    }

    if (!upcomingMatch.second_team && upcomingMatch.round_of < round_of) {
      upcomingMatch.second_team = winner.team;
      upcomingMatch.second_team_players = winner.players;
      upcomingMatch.first_team.score = 0;
      await this.repo.update({ id: upcomingMatch.id }, upcomingMatch);

      return upcomingMatch;
    }

    if (!upcomingMatch.second_team && round_of === upcomingMatch.round_of) {
      await this.repo.update(
        { id: upcomingMatch.id },
        {
          status: MatchStatusEnum.finished,
        },
      );
      const newMatch: TournamentGameCreateType = {
        first_team: upcomingMatch.first_team,
        first_team_players: upcomingMatch.first_team_players,
        second_team: winner.team,
        second_team_players: winner.players,
        round_of: nextRound,
        tournament_id,
        tournament_type: this.tournamentType,
        slug: await this.tournamentsCommon.getMatchSlug(tournament_id),
        createdAt: new Date(),
      };

      newMatch.first_team.score = 0;

      return await this.repo.save(newMatch);
    }
  }
  async runNextGameIfNeed(matchId: string): Promise<void> {
    const endedMatch = await this.repo.findOne({
      where: { id: matchId },
    });

    const tournament_id = endedMatch.tournament_id;

    const nextMatch = await this.getUpcomingMatch(endedMatch);

    if (!nextMatch) return null;

    const commands = TournamentGamesMapper.mapToGameRunCommands(nextMatch);
    const res = await this.tournamentsCommon.runTournamentGame(
      commands,
      tournament_id,
      nextMatch.id,
    );

    if (!res?.pack) {
      this.logger.error('Tournament game not runned!');
      return;
    }

    this.logger.verbose(`Tournament game by id: ${nextMatch.id} runned!`);
    await this.repo.update(
      { id: nextMatch.id },
      {
        status: MatchStatusEnum.ongoing,
      },
    );
  }

  private async createNextUpcomingMatch(
    tournament_id: number,
    winner: {
      team: TournamentGameTeamType;
      players: TeamPlayer[];
    },
    nextRound: number,
  ) {
    const newMatch: TournamentGameCreateType = {
      tournament_id,
      tournament_type: this.tournamentType,
      slug: await this.tournamentsCommon.getMatchSlug(tournament_id),
      first_team: winner.team,
      first_team_players: winner.players,
      round_of: nextRound,
      createdAt: new Date(),
    };

    await this.repo.save([newMatch]);
  }

  async updateGridAfterMatchEnd(gameServerId: string) {
    const endedMatch = await this.repo.findOne({
      where: {
        gameServerId,
      },
    });

    await this.getUpcomingMatch(endedMatch);
  }
}
