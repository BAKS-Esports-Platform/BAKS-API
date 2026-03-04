import { Inject, Injectable, Logger } from '@nestjs/common';
import { TournamentsRepository } from '../repository/tournament.repository';
import { TournamentChangeStatusDto } from '../dto/changeStatus-tournament.dto';
import { MicroservicesBootstrap } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, lastValueFrom, of, timeout } from 'rxjs';

const teamsInfoTake = 'take_teams_info';

@Injectable()
export class TournamentGamesService {
  private readonly logger = new Logger(TournamentGamesService.name);

  constructor(
    public readonly tournamentRepository: TournamentsRepository,
    @Inject(MicroservicesBootstrap.Names.TEAM_SERVICE)
    private readonly teamClient: ClientProxy,
  ) {}

  async getTeamsInfo(
    teams: string[],
    fields: string[] = ['slug', 'name'],
  ): Promise<{ id: number; slug: string; name: string }[]> {
    const reqRx = this.teamClient.send(teamsInfoTake, { teams, fields }).pipe(
      timeout({ first: 10000 }),
      catchError((err) => {
        this.logger.error(`Error in getting teams info!`);
        this.logger.error(err);
        return of(null);
      }),
    );

    return lastValueFrom(reqRx).catch((err) => {
      this.logger.error(err);
      return null;
    });
  }

  async takeTournamentWithPlayers(id: number, slug: string) {
    const tournament =
      await this.tournamentRepository.takeTournamentWithPlayers(id, slug);

    const teamsSet = new Set(tournament.participant.map((el) => el.team));

    const teamsInfo = await this.getTeamsInfo([...teamsSet].filter(Boolean));

    if (!teamsInfo) return tournament;

    const teamsDataMap = new Map<
      string,
      { name: string; id: number; slug: string }
    >(teamsInfo.map((el) => [el.slug, el]));

    tournament.participant.forEach((el) => {
      const teamInfo = teamsDataMap.get(el.team) || null;

      el['team_id'] = teamInfo?.id || null;
      el['team_slug'] = teamInfo?.slug || null;
      el.team = teamInfo?.name || null;
    });

    return tournament;
  }

  async changeTournamentStatus({ id, status }: TournamentChangeStatusDto) {
    try {
      await this.tournamentRepository.update(
        {
          id,
        },
        { status },
      );

      return true;
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }
}
