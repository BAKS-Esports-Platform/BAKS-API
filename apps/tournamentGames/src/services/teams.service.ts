import { MicroservicesBootstrap } from '@app/common';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, lastValueFrom, of, timeout } from 'rxjs';
import { RPCMessages } from '../constants';

@Injectable()
export class TeamsService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.TEAM_SERVICE)
    private readonly teamClient: ClientProxy,
  ) {}

  private logger = new Logger(TeamsService.name);

  async getTeamsInfo(teams: string[]) {
    const reqData = {
      teams,
      fields: ['slug', 'name', 'avatar', 'header', 'description'],
    };

    const resRx = this.teamClient
      .send(RPCMessages.TAKE_TEAMS_INFO, reqData)
      .pipe(
        timeout({ first: 10000 }),
        catchError((err) => {
          this.logger.error(`Error in getting teams info!`);
          this.logger.error(err);
          return of(null);
        }),
      );

    return lastValueFrom(resRx);
  }
}
