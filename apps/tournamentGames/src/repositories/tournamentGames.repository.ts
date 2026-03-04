import { Injectable, Logger } from '@nestjs/common';
import { TournamentGamesEntity } from '../entities/tournamentGames.entity';
import { AbstractRepository } from '@app/common';
import { TournamentGameCreateType } from '../types';
import { MatchStatusEnum } from '../enums/matchStatus.enum';
import { FindOptionsOrder } from 'typeorm';

@Injectable()
export class TournamentGamesRepository extends AbstractRepository<TournamentGamesEntity>(
  TournamentGamesEntity,
) {
  protected readonly logger = new Logger(TournamentGamesRepository.name);

  async createMany(data: TournamentGameCreateType[]) {
    return this.repository.save(data);
  }

  async findUpcomingsMatchesByTournamentsId(id: string) {
    return this.repository
      .createQueryBuilder('m')
      .where('m.tournament_id = :id')
      .andWhere('m.status = :status', { id, status: MatchStatusEnum.upcoming });
  }

  async getUpcomingMatchesCountWithTeams(id: number): Promise<number> {
    return this.repository
      .createQueryBuilder()
      .where('tournament_id = :id')
      .andWhere('status = :status', { id, status: MatchStatusEnum.upcoming })
      .andWhere('second_team IS NOT NULL')
      .getCount();
  }

  findByTournamentId(tournament_id: number) {
    return this.repository.find({
      where: { tournament_id },
      order: { round_of: 'desc' },
    });
  }

  async findOneByOrdering(
    tournament_id: number,
    order: FindOptionsOrder<TournamentGamesEntity>,
  ) {
    return this.repository
      .findOneOrFail({
        where: {
          tournament_id,
        },
        order,
      })
      .catch(() => null);
  }
}
