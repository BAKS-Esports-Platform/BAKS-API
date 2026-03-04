import { Inject, Injectable, Logger } from '@nestjs/common';
import { TournamentStatusEnum } from '../enums/tournamentStatus.enum';
import { TOURNAMENT_SERVICE } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, lastValueFrom, of, timeout } from 'rxjs';
import { RPCMessages } from '../constants';
import { TournamentDataDto } from '../dto/tournamenData.dto';

export type TournamentChangeStatusType = {
  id: number;
  status: TournamentStatusEnum;
};

@Injectable()
export class TournamentService {
  private logger = new Logger(TournamentService.name);

  constructor(
    @Inject(TOURNAMENT_SERVICE) private readonly tournamentClient: ClientProxy,
  ) {}

  getTournamentFullInfo(id: number): Promise<TournamentDataDto> {
    return lastValueFrom(
      this.tournamentClient
        .send(RPCMessages.TAKE_TOURNAMENT_MATCHES_INFO, { id })
        .pipe(
          timeout({ first: 10000 }),
          catchError((err) => {
            this.logger.error(err);
            return of(null);
          }),
        ),
    );
  }

  changeTournamentStatus(data: TournamentChangeStatusType) {
    return lastValueFrom(
      this.tournamentClient.send('change_status_tournament', data).pipe(
        timeout({ first: 10000 }),
        catchError((err) => {
          this.logger.error(err);
          return of(false);
        }),
      ),
    );
  }
}
