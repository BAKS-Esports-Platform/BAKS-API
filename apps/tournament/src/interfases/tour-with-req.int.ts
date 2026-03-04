import { ParticipantEntity } from '../entities/participant.entity';
import { TournamentsEntity } from '../entities/tournament.entity';

export interface TournamentWithRequest extends TournamentsEntity {
  request?: ParticipantEntity[];
}
