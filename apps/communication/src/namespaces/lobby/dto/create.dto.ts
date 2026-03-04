import { LobbyTypeEnum } from '@ws/session/contracts/lobby.interface';
import { IsEnum } from 'class-validator';

export class CreateLobbyDto {
  @IsEnum(LobbyTypeEnum)
  type: LobbyTypeEnum;
}
