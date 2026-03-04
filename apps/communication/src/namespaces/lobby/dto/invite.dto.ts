import { IsString } from 'class-validator';

export class InviteToLobbyDto {
  @IsString()
  to: string;
}
