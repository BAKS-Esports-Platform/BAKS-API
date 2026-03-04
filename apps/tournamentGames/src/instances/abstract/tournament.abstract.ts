import { TournamentDataDto } from '../../dto/tournamenData.dto';
import { TournamentGamesEntity } from '../../entities/tournamentGames.entity';
import { TournamentTypesEnum } from '../../enums/tournamentTypes.enum';

export abstract class TournamentAbstract {
  abstract readonly tournamentType: TournamentTypesEnum;

  abstract createInitialGrid(
    payload: TournamentDataDto,
  ): Promise<TournamentGamesEntity[] | null>;

  abstract runInitialMatches(
    tournament_id: number,
    serversCount?: number,
  ): Promise<void>;

  abstract runNextGameIfNeed(matchId: string): Promise<void>;
}
