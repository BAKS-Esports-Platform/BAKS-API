import { MapPullEnum } from '@ws/session/contracts/lobby.interface';
import { IsEnum } from 'class-validator';

export class BanMapDto {
  @IsEnum(MapPullEnum)
  map: MapPullEnum;
}
