import { TournamentStatus } from '../entities/tournament.entity';

export class TournamentChangeStatusDto {
  id: number;

  status: TournamentStatus;
}
