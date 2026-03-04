import { IsString } from 'class-validator';

export class TWarmupDto {
  @IsString()
  mode: string;
  @IsString()
  map: string;
  @IsString()
  maxPlayers: string;
  @IsString()
  currentPlayers: string;
  @IsString()
  id: string;
}
