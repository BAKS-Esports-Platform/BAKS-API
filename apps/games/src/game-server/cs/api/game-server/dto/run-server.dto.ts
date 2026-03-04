import { MapPullEnum } from '@ws/session/contracts/lobby.interface';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { GameServerModeEntity } from '../../../entities/modes.entity';
import { GameServerRegionEntity } from '../../../entities/region.entity';

export class RunGameServerDto {
  @IsOptional()
  @IsString()
  lobbyId?: string;

  @IsEnum(MapPullEnum)
  map: MapPullEnum;

  @IsNumber()
  mode: number | GameServerModeEntity;

  @IsNumber()
  maxPlayers: number;

  @IsNumber()
  region: number | GameServerRegionEntity;

  @IsOptional()
  @IsBoolean()
  generatePassword?: boolean;

  @IsOptional()
  @IsString()
  password?: string;

  @IsOptional()
  steamIds?: string[];
}
