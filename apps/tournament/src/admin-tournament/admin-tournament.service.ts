import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import * as moment from 'moment';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TournamentService } from '../services/tournament.service';
import { UpdateAdminTournamentDto } from '../dto/update-tournament.dto';
import { TournamentStatus } from '../entities/tournament.entity';
import { TournamentsAdminPagination } from '../dto/pagination-tournament.dto';
import { catchError, lastValueFrom, of, timeout } from 'rxjs';

@Injectable()
export class adminTourService extends TournamentService {
  private readonly logger = new Logger(adminTourService.name);

  async adminUpdateTour(
    slug: string,
    updateAdminTournamentDto: UpdateAdminTournamentDto,
  ) {
    const res = await this.tournamentRepository.update(
      { slug: slug },
      {
        ...updateAdminTournamentDto,
        prize_pool: await this.putTourArray(
          updateAdminTournamentDto.prize_pool,
        ),
      },
    );

    await this.sendConfirmedTournament(updateAdminTournamentDto?.status, slug);

    return res;
  }

  private async sendConfirmedTournament(
    status: TournamentStatus,
    slug: string,
  ) {
    // if (status !== TournamentStatus.confirmed) return;

    const { start_at, end_registration, id } = await this.getOneTour(slug);

    const resObj = this.tournamentGamesClient
      .send('tournament_status_changed', {
        id,
        start_at,
        end_registration,
        status,
      })
      .pipe(
        timeout({ first: 10000 }),
        catchError((err) => {
          this.logger.error(err);
          return of({ status: false });
        }),
      );

    const res = await lastValueFrom(resObj);

    if (!res.status) {
      throw new InternalServerErrorException(
        'Tournament-games service not available!',
      );
    }
  }

  async getAllTours(query: TournamentsAdminPagination) {
    return await this.tournamentRepository.findAll(query, {
      transform: false,
      relations: ['organizator', 'settings'],
    });
  }

  async getOneTour(slug: string) {
    return await this.tournamentRepository.findOne(
      { slug: slug },
      { skipError: false, relations: ['organizator', 'settings'] },
    );
  }

  @Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT)
  async deleteApplication() {
    const application = await this.tournamentRepository.findAuto(
      TournamentStatus.created,
    );
    const cur_date = moment();
    for (const app of application) {
      const check = moment(app.created_at).add(30, 'days');
      if (check.isSameOrBefore(cur_date)) {
        await this.removeTour(app.slug);
      }
    }
    console.log('CRON remove tournament application');
  }

  async removeTour(slug: string) {
    return await this.tournamentRepository.remove({ slug: slug });
  }
}
