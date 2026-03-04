import { IsString } from 'class-validator';

export class CancelGameDto {
  @IsString()
  packId: string;

  usersNotConnectedSteamIds: string[];
  gameServerId: string[];
}
