import { TournamentStatusEnum } from '../enums/tournamentStatus.enum';
import { TournamentSettings } from '../types/tournamentSetting.type';
import { IsNumber, IsNumberString, IsString } from 'class-validator';

export class StartTournamentGameDto {
  @IsString()
  first_team_name: string;
  @IsString()
  second_team_name: string;

  @IsNumberString({}, { each: true })
  first_team_players: string[];
  @IsNumberString({}, { each: true })
  second_team_players: string[];
  @IsNumber()
  tournament_id: number;
  @IsString()
  match_id: string;
}

export class TournamentDataDto {
  id: number;
  name: string;
  slug: string;
  status: TournamentStatusEnum;
  created_at: string;
  start_at: string;
  end_registration: string;
  participant: TournamentParticipant[];
  settings: TournamentSettings;
}

export class TournamentParticipant {
  id: number;
  player: number;
  team?: string;
  team_id?: number;
  team_slug?: string;
  confirmed: boolean;
  steam_id?: string;
}
