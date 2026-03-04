import { GameTypeEnum } from '@ws/session/contracts/lobby.interface';
import { Expose } from 'class-transformer';
import { IsEnum } from 'class-validator';

export class DotaDto {
  @Expose()
  @IsEnum(GameTypeEnum)
  type: GameTypeEnum;
}
