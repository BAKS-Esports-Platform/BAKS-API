import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { TournamentGamesEntity } from '../entities/tournamentGames.entity';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TournamentService } from '../services/tournament.service';
import { TournamentDataDto } from '../dto/tournamenData.dto';
import { TournamentTypesEnum } from '../enums/tournamentTypes.enum';
import { SingleElimination } from './singleElimination.tournament';
import { TournamentAbstract } from './abstract/tournament.abstract';
import { TournamentStatusEnum } from '../enums/tournamentStatus.enum';
import { TournamentsCommonService } from './tournamentsCommon.service';

@Injectable()
export class TournamentsManager {
  private logger = new Logger(TournamentsManager.name);

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(TournamentGamesEntity)
    public readonly repository: Repository<TournamentGamesEntity>,
    private readonly tournamentService: TournamentService,
    private readonly tournamentsCommon: TournamentsCommonService,
  ) {}

  createInitialGrid(data: TournamentDataDto, tourType: TournamentTypesEnum) {
    const tournament = this.getTournamentByType(tourType);
    return tournament.createInitialGrid(data);
  }

  async runInitialMatches(tournament_id: number) {
    const match = await this.getSimpleMatchData(undefined, tournament_id);

    if (!match) {
      this.logger.verbose(
        `Matches for  tournament by id: ${tournament_id} not found!`,
      );
      await this.tournamentService.changeTournamentStatus({
        id: tournament_id,
        status: TournamentStatusEnum.finished,
      });
      return;
    }

    this.logger.verbose('Run initial matches!');
    const tournament = this.getTournamentByType(match.tournament_type);
    return tournament.runInitialMatches(tournament_id);
  }

  async runNextGameIfNeed(matchId: string) {
    const match = await this.getSimpleMatchData(matchId);

    const tournament = this.getTournamentByType(match.tournament_type);
    return tournament.runNextGameIfNeed(matchId);
  }

  private getTournamentByType(
    tourType: TournamentTypesEnum,
  ): TournamentAbstract {
    switch (tourType) {
      case TournamentTypesEnum.SINGLE_ELIMINATION:
        return new SingleElimination(
          this.repository,
          this.config,
          this.tournamentService,
          this.tournamentsCommon,
        );

      default:
        throw new BadRequestException('Invalid tournament mode!');
    }
  }

  getSimpleMatchData(id: string, tournament_id?: number) {
    return this.repository.findOne({
      where: { id, tournament_id },
      select: ['id', 'tournament_type'],
    });
  }
}
