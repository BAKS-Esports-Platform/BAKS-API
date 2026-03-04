import { IsNumber, IsNumberString, IsString } from 'class-validator';

export class StartTournamentDto {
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
