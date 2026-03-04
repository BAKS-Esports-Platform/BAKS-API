import { StartTypeEnum } from '@ws/session/contracts/lobby.interface';
import { Allow, IsNotEmpty, IsString } from 'class-validator';

export class StartDto {
  @IsNotEmpty()
  @IsString()
  identities: string;

  @Allow()
  type: StartTypeEnum;
}
