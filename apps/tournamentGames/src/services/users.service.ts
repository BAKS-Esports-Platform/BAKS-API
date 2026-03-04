import { MicroservicesBootstrap } from '@app/common';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, lastValueFrom, of, timeout } from 'rxjs';
import { RPCMessages } from '../constants';

@Injectable()
export class UsersService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.AUTH_SERVICE)
    private readonly usersClient: ClientProxy,
  ) {}

  private logger = new Logger(UsersService.name);

  async getUsersInfo(ids: number[]): Promise<
    {
      id: number;
      nickname: string;
      slug: string;
      avatar: string;
      header: string;
    }[]
  > {
    const reqData = {
      user: ids,
      fields: ['nickname', 'slug', 'avatar', 'header'],
      relations: ['rating'],
    };

    const resRx = this.usersClient
      .send(RPCMessages.TAKE_USERS_INFO, reqData)
      .pipe(
        timeout({ first: 10000 }),
        catchError((err) => {
          this.logger.error(`Error in getting users info!`);
          this.logger.error(err);
          return of(null);
        }),
      );

    return lastValueFrom(resRx);
  }
}
